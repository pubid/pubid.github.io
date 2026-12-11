#!/usr/bin/env node
// The benchmark evaluator: THE single implementation of the evaluation
// protocol (issue pubid/pubid.github.io#47, umbrella pubid#809).
//
//   node scripts/evaluate-benchmark.mjs --predictions <file> [options]
//
// Reads the benchmark dataset (JSONL; resolved from
// public/benchmark/dataset/manifest.json unless --dataset is given) and a
// predictions JSONL (the submission format below), computes the metrics,
// and writes the score JSON (schema pubid-benchmark/score@1).
//
// Submission format (predictions JSONL; one row per attempted dataset row):
//   {"id":"<dataset row id>","kind":"parse","canonical":"ISO 1234:2020",
//    "components":{...},"urn":"urn:..."}     <- a parse attempt
//   {"id":"<dataset row id>","kind":"reject"} <- a rejection attempt
// Dataset rows absent from the predictions file are UNATTEMPTED: they
// count as misses on every metric (an empty submission scores zero, not
// excluded). Prediction ids outside the dataset abort the evaluation —
// that is a mismatched submission, not a low score.
//
// Metrics (all defined once, here):
//   canonical_exact_match  over kind:parse rows: prediction is a parse
//     and predicted canonical == expected canonical, byte-exact.
//   component_f1  over kind:parse rows that carry components: micro-F1
//     over the typed-component slots. A slot is one top-level key of the
//     expected `components` object; a predicted slot matches when the
//     key exists in the expected components and the normalized values
//     are equal (objects key-sorted, arrays order-sensitive, scalars
//     exact). Parsed-but-wrong or unattempted rows contribute every
//     expected slot as a false negative; extra/mismatched predicted
//     slots are false positives.
//   urn_accuracy  over kind:parse rows whose expected urn is non-null:
//     predicted urn == expected urn, byte-exact. A missing, null or
//     mismatched prediction is a miss. Rows with no expected urn are
//     outside the metric.
//   rejection_accuracy  over kind:reject rows: prediction is kind:reject.
//   false_rejection_rate  over kind:parse rows: prediction is kind:reject
//     (informational; canonical_exact_match already punishes it).
//
// The output is deterministic: no timestamps, sorted per-flavor keys.

import fs from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import readline from 'node:readline'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)

function flag(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
function need(name) {
  const v = flag(name)
  if (!v) {
    console.error(`missing required flag ${name}`)
    process.exit(2)
  }
  return v
}

function readJsonl(file, onRow) {
  const rl = readline.createInterface({
    input: fs.createReadStream(file, 'utf8'),
    crlfDelay: Infinity,
  })
  return new Promise((resolve, reject) => {
    let n = 0
    rl.on('line', (line) => {
      if (!line.trim()) return
      n += 1
      try {
        onRow(JSON.parse(line))
      } catch (err) {
        reject(new Error(`${file}:${n}: ${err.message}`))
        rl.close()
      }
    })
    rl.on('close', resolve)
    rl.on('error', reject)
  })
}

// The dataset: --dataset wins, else the manifest's current dataset file.
const datasetArg = flag('--dataset')
const datasetFile = datasetArg
  ? path.resolve(datasetArg)
  : (() => {
      const manifest = JSON.parse(
        fs.readFileSync(
          path.join(ROOT, 'public', 'benchmark', 'dataset', 'manifest.json'),
          'utf8',
        ),
      )
      return path.join(
        ROOT, 'public', 'benchmark', 'dataset', manifest.dataset,
      )
    })()

const predictionsFile = path.resolve(need('--predictions'))
const outFlag = flag('--out')

const submitter = flag('--submitter') ?? 'anonymous'
const engine = flag('--engine') ?? 'unknown'
const engineVersion = flag('--engine-version') ?? 'unknown'
const engineLanguage = flag('--engine-language') ?? 'unknown'
const engineUrl = flag('--engine-url') ?? null
const notes = flag('--notes') ?? null

// -- load the dataset -------------------------------------------------------

const dataset = new Map() // id -> row
await readJsonl(datasetFile, (row) => {
  if (dataset.has(row.id)) throw new Error(`duplicate dataset id ${row.id}`)
  dataset.set(row.id, row)
})

// -- deterministic component normalization ----------------------------------

function normalize(value) {
  if (value === null || typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (Array.isArray(value)) return value.map(normalize)
  const out = {}
  for (const key of Object.keys(value).sort()) out[key] = normalize(value[key])
  return out
}
function same(a, b) {
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b))
}

// -- score ------------------------------------------------------------------
// Every dataset row is accounted: an unattempted row (absent from the
// predictions file) is a miss on every metric — a submission cannot
// score by cherry-picking. Denominators are the FULL dataset counts.

const preds = new Map() // id -> prediction
await readJsonl(predictionsFile, (pred) => {
  if (!pred.id || typeof pred.id !== 'string') {
    console.error(`prediction row without an id: ${JSON.stringify(pred)}`)
    process.exit(1)
  }
  preds.set(pred.id, pred)
})
for (const id of preds.keys()) {
  if (!dataset.has(id)) {
    console.error(
      `prediction id ${JSON.stringify(id)} is not in the dataset ` +
      `(${datasetFile}) — mismatched submission, aborting`,
    )
    process.exit(1)
  }
}

const perFlavor = new Map()

function newBucket() {
  return {
    parse_rows: 0, reject_rows: 0, urn_rows: 0,
    canonical: 0, false_rejects: 0,
    comp_tp: 0, comp_fp: 0, comp_fn: 0, comp_rows: 0,
    urn: 0, rejected: 0, attempted: 0,
  }
}
function bucket(flavor) {
  let b = perFlavor.get(flavor)
  if (!b) { b = newBucket(); perFlavor.set(flavor, b) }
  return b
}

for (const row of dataset.values()) {
  const pred = preds.get(row.id) ?? null
  const a = bucket(row.flavor)
  if (pred) a.attempted += 1
  if (row.kind === 'parse') {
    a.parse_rows += 1
    if (row.expected.urn != null) a.urn_rows += 1
    const isParse = pred != null && pred.kind === 'parse'
    if (pred != null && !isParse) a.false_rejects += 1
    if (isParse && pred.canonical === row.expected.canonical) a.canonical += 1
    if (row.expected.urn != null) {
      if (isParse && typeof pred.urn === 'string' && pred.urn === row.expected.urn) a.urn += 1
    }
    const expectedSlots = Object.entries(row.expected.components ?? {})
    if (expectedSlots.length > 0) {
      a.comp_rows += 1
      const predicted = isParse ? (pred.components ?? {}) : {}
      const predictedKeys = new Set(Object.keys(predicted))
      for (const [key, value] of expectedSlots) {
        if (predictedKeys.has(key) && same(predicted[key], value)) a.comp_tp += 1
        else a.comp_fn += 1
      }
      for (const key of predictedKeys) {
        if (!(key in (row.expected.components ?? {})) ||
            !same(predicted[key], row.expected.components[key])) a.comp_fp += 1
      }
    }
  } else {
    a.reject_rows += 1
    if (pred != null && pred.kind === 'reject') a.rejected += 1
  }
}

const r6 = (x) => Math.round(x * 1e6) / 1e6
const ratio = (num, den) => (den > 0 ? r6(num / den) : null)
const f1Of = (b) => {
  const den = 2 * b.comp_tp + b.comp_fp + b.comp_fn
  return den > 0 ? r6((2 * b.comp_tp) / den) : null
}

function metricsOf(b) {
  return {
    rows: b.parse_rows + b.reject_rows,
    parse_rows: b.parse_rows,
    reject_rows: b.reject_rows,
    attempted: b.attempted,
    canonical_exact_match: ratio(b.canonical, b.parse_rows),
    component_f1: f1Of(b),
    component_slots: { tp: b.comp_tp, fp: b.comp_fp, fn: b.comp_fn },
    urn_accuracy: ratio(b.urn, b.urn_rows),
    urn_rows: b.urn_rows,
    rejection_accuracy: ratio(b.rejected, b.reject_rows),
    false_rejection_rate: ratio(b.false_rejects, b.parse_rows),
  }
}

const perFlavorOut = {}
const acc = newBucket()
for (const [flavor, b] of [...perFlavor.entries()].sort()) {
  perFlavorOut[flavor] = metricsOf(b)
  for (const key of Object.keys(acc)) acc[key] += b[key]
}

const score = {
  score_schema: 'pubid-benchmark/score@1',
  submitter,
  engine: {
    name: engine,
    version: engineVersion,
    language: engineLanguage,
    ...(engineUrl ? { url: engineUrl } : {}),
  },
  dataset: {
    file: path.basename(datasetFile),
    sha256: sha256Of(datasetFile),
  },
  evaluated: {
    dataset_rows: dataset.size,
    attempted: acc.attempted,
    unattempted: dataset.size - acc.attempted,
  },
  metrics: metricsOf(acc),
  per_flavor: perFlavorOut,
  ...(notes ? { notes } : {}),
  evaluator: 'scripts/evaluate-benchmark.mjs',
}

function sha256Of(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex')
}

const json = JSON.stringify(score, null, 2) + '\n'
if (outFlag) fs.writeFileSync(path.resolve(outFlag), json)
else process.stdout.write(json)

const m = score.metrics
console.error(
  `evaluated ${score.evaluated.attempted}/${dataset.size} rows: ` +
  `canonical EM ${(m.canonical_exact_match * 100).toFixed(2)}%, ` +
  `component F1 ${(m.component_f1 * 100).toFixed(2)}%, ` +
  `URN ${(m.urn_accuracy * 100).toFixed(2)}% (${m.urn_rows} rows), ` +
  `rejection ${(m.rejection_accuracy * 100).toFixed(2)}%, ` +
  `false rejects ${(m.false_rejection_rate * 100).toFixed(2)}%`,
)
