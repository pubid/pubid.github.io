#!/usr/bin/env node
// The TypeScript engine probe: run @pubid/pubid (npm) over the benchmark
// dataset and emit its predictions as a submission file
// (issue pubid/pubid.github.io#47, umbrella pubid#809).
//
//   npm install @pubid/pubid            # in a scratch dir
//   node scripts/probe-ts-benchmark.mjs \
//     --pkg /path/to/scratch/node_modules/@pubid/pubid \
//     --dataset public/benchmark/dataset/<file>.jsonl \
//     --predictions /tmp/predictions-ts.jsonl
//
// The published npm package is the entry under test (not a checkout) —
// the probe reads its version from the installed package.json. The
// package's implementation lanes are used the way its own conformance
// runner uses them: grammar-ported flavors parse open-endedly; flavors
// whose grammar is not ported yet (adobe, sae) resolve over the
// package's bundled corpus — the package's shipped behavior, scored
// as-is and noted in the score file. Each representation (canonical,
// components, URN) is guarded separately, mirroring the package's
// conformance semantics: a representation failure is a null field, not
// a rejection. Component/URN predictions come from the re-parse of the
// predicted canonical render when that re-parse succeeds (the corpus's
// canonicalization rule); failures fall back to the direct parse.

import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
function flag(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const pkg = path.resolve(flag('--pkg') ?? 'node_modules/@pubid/pubid')
const dataset = path.resolve(flag('--dataset'))
const predictions = path.resolve(flag('--predictions'))
if (!fs.existsSync(path.join(pkg, 'package.json')) || !dataset) {
  console.error('usage: probe-ts-benchmark.mjs --pkg <@pubid/pubid dir> --dataset <file> --predictions <file>')
  process.exit(2)
}

const manifest = JSON.parse(
  fs.readFileSync(path.join(pkg, 'package.json'), 'utf8'),
)
console.error(`engine @pubid/pubid ${manifest.version} from ${pkg}`)

const engine = await import(pathToFileURL(path.join(pkg, 'dist', 'index.js')))
const { grammarImplementation, corpusModeImplementation, loadBundledCorpus } =
  engine

const corpusFlavors = new Map(
  [...loadBundledCorpus().flavors].map(([name, payloads]) => [name, payloads]),
)
const impls = new Map()
function implFor(flavor) {
  let impl = impls.get(flavor)
  if (impl !== undefined) return impl
  const grammar = grammarImplementation(flavor)
  impl = grammar ?? (corpusFlavors.has(flavor)
    ? corpusModeImplementation(corpusFlavors.get(flavor).cases)
    : null)
  impls.set(flavor, impl)
  return impl
}

const guarded = (fn) => {
  try {
    return fn()
  } catch {
    return null
  }
}

function predictionFor(row, impl) {
  const id = impl.parse(row.input)
  const canonical = guarded(() => id.toHuman())
  // The resolved identity: re-parse the canonical render when it
  // re-parses (the corpus's canonicalization rule), else the direct
  // parse. A render equal to the input would be the same parse call
  // again, so skip it.
  const source =
    canonical === null || canonical === row.input
      ? id
      : guarded(() => impl.parse(canonical)) || id
  const components = guarded(() => source.toHash()) ?? {}
  const urn = guarded(() => {
    const u = source.toUrn()
    return typeof u === 'string' ? u : null
  })
  return {
    id: row.id,
    kind: 'parse',
    ...(canonical === null ? {} : { canonical }),
    components,
    urn,
  }
}

const out = fs.createWriteStream(predictions)
let parseN = 0
let rejectN = 0
let noFlavor = 0

function processLine(line) {
  if (!line.trim()) return
  const row = JSON.parse(line)
  const impl = implFor(row.flavor)
  if (impl === null) {
    // Flavor the package does not carry: emit nothing — the row stays
    // unattempted and the evaluator scores it as a miss.
    noFlavor += 1
    return
  }
  let pred
  try {
    pred = predictionFor(row, impl)
    parseN += 1
  } catch {
    pred = { id: row.id, kind: 'reject' }
    rejectN += 1
  }
  out.write(JSON.stringify(pred) + '\n')
}

await new Promise((resolve, reject) => {
  const rl = readline.createInterface({
    input: fs.createReadStream(dataset, 'utf8'),
    crlfDelay: Infinity,
  })
  rl.on('line', processLine)
  rl.on('close', () => { out.end(resolve) })
  rl.on('error', reject)
})

console.error(
  `attempted ${parseN} parse + ${rejectN} reject rows` +
  (noFlavor > 0 ? ` (${noFlavor} rows skipped: flavor not carried)` : ''),
)
