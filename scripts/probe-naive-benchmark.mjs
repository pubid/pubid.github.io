#!/usr/bin/env node
// The independent baseline for the identifier-parsing benchmark (issue #73).
//
// A naive echo parser: no grammar, no schema, no URN. It takes every input
// at face value — canonical = the input string — emits no components and
// no URN, and never rejects. It exists to give the leaderboard a floor
// that is not one of the pubid engines' own scores: any engine should
// clear it, and the gap between the baseline and the reference engines is
// the work the benchmark measures.
//
// Usage:
//   node scripts/probe-naive-benchmark.mjs \
//     --dataset public/benchmark/dataset/<file>.jsonl \
//     --predictions /tmp/predictions-naive.jsonl
//
// Every dataset row is attempted (the baseline has no coverage gap):
// a parse row is answered with canonical = its own input, components {},
// urn null; a reject row is answered the same way (the baseline cannot
// know it should reject — that is the point).

import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
function flag(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const dataset = flag('--dataset') ? path.resolve(flag('--dataset')) : undefined
const predictions = flag('--predictions') ? path.resolve(flag('--predictions')) : undefined
if (!dataset || !predictions) {
  console.error('usage: probe-naive-benchmark.mjs --dataset <file> --predictions <file>')
  process.exit(2)
}

const lines = fs.readFileSync(dataset, 'utf8').split('\n').filter((l) => l.trim())
const out = fs.createWriteStream(predictions)
let parseN = 0
let rejectN = 0

for (const line of lines) {
  const row = JSON.parse(line)
  out.write(
    JSON.stringify({
      id: row.id,
      kind: 'parse',
      canonical: row.input,
      components: {},
      urn: null,
    }) + '\n',
  )
  if (row.kind === 'parse') parseN += 1
  else rejectN += 1
}
out.end()
console.error(`naive echo baseline: answered ${parseN + rejectN} rows (${parseN} parse + ${rejectN} reject)`)
