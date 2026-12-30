#!/usr/bin/env node
// One-command benchmark refresh (issue #102): export the dataset from a
// pubid-testsuite checkout, run the four engine probes with wall-clock
// timing, evaluate each with the submitter/engine metadata pinned by the
// committed score files (and benchmark.spec.ts), write the score JSONs —
// now including the `throughput` object no other script produces — bump
// the ruby version needle in the benchmark spec, refresh
// src/data/pubid-version.json and finish with the staleness check.
//
// Usage:
//   node scripts/refresh-benchmark.mjs \
//     --testsuite <pubid-testsuite checkout> \
//     --ruby-lib <pubid gem lib dir> --ruby-gemfile <Gemfile pinning pubid+parsanol> \
//     --ts-pkg <@pubid/pubid package dir> --rust-bin <pubid binary> \
//     --ruby-version 2.0.106 --ts-version 0.1.118 \
//     --rust-version "0.1.7 @ f1258aff (main)"
//
// Options:
//   --testsuite PATH      pubid-testsuite checkout (default: env PUBID_TESTSUITE_DIR)
//   --ruby-lib PATH       the installed pubid gem's lib dir (PUBID_LIB for the ruby probe)
//   --ruby-gemfile PATH   Gemfile pinning pubid + parsanol (BUNDLE_GEMFILE for the ruby probe)
//   --ts-pkg PATH         the @pubid/pubid npm package directory
//   --rust-bin PATH       the pubid binary built from the release commit
//   --ruby-version V      ruby engine version (engine.version, throughput.measured_with, spec needle)
//   --ts-version V        ts engine version
//   --rust-version V      rust engine version (may carry the commit, e.g. "0.1.7 @ f1258aff (main)")
//   --out-dir PATH        where predictions + evaluation intermediates go (default: a temp dir)
//   --timings-file PATH   JSON {ruby: seconds, ts: ..., rust: ..., naive: ...} to reuse instead of
//                         the probe wall clocks (for a re-run of the assemble step alone)
//   --skip LIST           comma-separated steps to skip: export,probes,evaluate,assemble,spec,versionjson,staleness
//   --dry-run             print the resolved plan and exit
//
// Exit codes: 0 ok, 1 a step failed, 2 usage / setup error.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCORES = path.join(ROOT, 'src', 'data', 'benchmark', 'scores')
const MANIFEST = path.join(ROOT, 'public', 'benchmark', 'dataset', 'manifest.json')

function flag(name) {
  const i = process.argv.indexOf(`--${name}`)
  if (i === -1) return undefined
  const v = process.argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}
function usage(message) {
  console.error(`refresh-benchmark: ${message}`)
  process.exit(2)
}
function need(name, hint) {
  const v = flag(name)
  if (!v || v === true) usage(`--${name} is required${hint ? ` (${hint})` : ''}`)
  return v
}

const HARNESS = {
  ruby: 'scripts/probe-ruby-benchmark.rb (in-process, single-threaded; shared host)',
  ts: 'scripts/probe-ts-benchmark.mjs (in-process, Node; shared host)',
  rust: 'scripts/probe-rust-benchmark.mjs (one `pubid batch` process for the whole dataset; shared host)',
  naive: 'scripts/probe-naive-benchmark.mjs (in-process, Node)',
}

// file: the committed score JSON, probe: the script, flag: the version option.
const ENGINES = [
  { key: 'ruby', file: 'pubid-ruby.json', probe: 'scripts/probe-ruby-benchmark.rb', versionFlag: 'ruby-version' },
  { key: 'ts', file: 'pubid-ts.json', probe: 'scripts/probe-ts-benchmark.mjs', versionFlag: 'ts-version' },
  { key: 'rust', file: 'pubid-rust.json', probe: 'scripts/probe-rust-benchmark.mjs', versionFlag: 'rust-version' },
  { key: 'naive', file: 'baseline-naive.json', probe: 'scripts/probe-naive-benchmark.mjs', versionFlag: null },
]

const skip = new Set(
  String(flag('skip') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
)
const dryRun = Boolean(flag('dry-run'))
const steps = ['export', 'probes', 'evaluate', 'assemble', 'spec', 'versionjson', 'staleness']
function disabled(step) {
  return skip.has(step)
}

// The ruby version drives the spec needle and pubid-version.json; the
// other engine flags are only needed when their probe runs.
const rubyVersion = need('ruby-version', 'e.g. 2.0.106')
const tsVersion = disabled('probes') ? String(flag('ts-version') ?? '') : need('ts-version')
const rustVersion = disabled('probes') ? String(flag('rust-version') ?? '') : need('rust-version')
const testsuite = flag('testsuite') ?? process.env.PUBID_TESTSUITE_DIR
if (!disabled('export') && (!testsuite || testsuite === true)) {
  usage('--testsuite <pubid-testsuite checkout> is required (or env PUBID_TESTSUITE_DIR)')
}
const rubyLib = disabled('probes') ? '' : need('ruby-lib', 'the installed pubid gem lib dir')
const rubyGemfile = disabled('probes') ? '' : need('ruby-gemfile', 'a Gemfile pinning pubid + parsanol')
const tsPkg = disabled('probes') ? '' : need('ts-pkg', 'the @pubid/pubid package dir')
const rustBin = disabled('probes') ? '' : need('rust-bin', 'the pubid binary')

const timingsFile = flag('timings-file')
if (timingsFile && !disabled('probes')) usage('--timings-file cannot be combined with the probes step (skip probes)')
const outDir = path.resolve(
  String(flag('out-dir') ?? path.join(os.tmpdir(), `pubid-benchmark-refresh-${process.pid}`)),
)

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}
function committedScore(engine) {
  return readJson(path.join(SCORES, engine.file))
}
function run(cmd, args, opts = {}) {
  if (dryRun) {
    console.log(`[dry-run] ${cmd} ${args.join(' ')}`)
    return
  }
  const res = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: opts.capture ? 'pipe' : 'inherit',
    env: opts.env ?? process.env,
    maxBuffer: 64 * 1024 * 1024,
  })
  if (res.error) {
    console.error(`refresh-benchmark: ${cmd}: ${res.error.message}`)
    process.exit(1)
  }
  if (res.status !== 0) {
    if (opts.capture && res.stderr) process.stderr.write(res.stderr)
    console.error(`refresh-benchmark: step failed (exit ${res.status}): ${cmd} ${args.join(' ')}`)
    process.exit(1)
  }
  return res
}

// -- 1. export ---------------------------------------------------------------

if (!disabled('export')) {
  console.log('== export: dataset from', testsuite)
  run(process.execPath, ['scripts/export-benchmark.mjs', '--testsuite', path.resolve(testsuite)])
}
const manifest = dryRun && !fs.existsSync(MANIFEST) ? null : readJson(MANIFEST)
const datasetName = manifest?.dataset ?? 'public/benchmark/dataset/<manifest.dataset>'
const datasetPath = path.join(ROOT, 'public', 'benchmark', 'dataset', datasetName)
if (!dryRun && !fs.existsSync(datasetPath)) usage(`dataset not found: ${datasetPath} (run the export step)`)
const rows = manifest?.rows?.total

// -- 2. probes (wall clock) --------------------------------------------------

const timings = {}
const predPath = (key) => path.join(outDir, `predictions-${key}.jsonl`)
if (timingsFile) Object.assign(timings, readJson(path.resolve(String(timingsFile))))

if (!disabled('probes')) {
  fs.mkdirSync(outDir, { recursive: true })
  for (const engine of ENGINES) {
    console.log(`== probe: ${engine.key}`)
    const t0 = process.hrtime.bigint()
    if (engine.key === 'ruby') {
      const env = { ...process.env, PUBID_LIB: path.resolve(rubyLib) }
      if (rubyGemfile) env.BUNDLE_GEMFILE = path.resolve(rubyGemfile)
      run('bundle', ['exec', 'ruby', engine.probe, '--dataset', datasetPath, '--predictions', predPath(engine.key)], { env })
    } else if (engine.key === 'ts') {
      run(process.execPath, [engine.probe, '--pkg', path.resolve(tsPkg), '--dataset', datasetPath, '--predictions', predPath(engine.key)])
    } else if (engine.key === 'rust') {
      run(process.execPath, [engine.probe, '--bin', path.resolve(rustBin), '--dataset', datasetPath, '--predictions', predPath(engine.key)])
    } else {
      run(process.execPath, [engine.probe, '--dataset', datasetPath, '--predictions', predPath(engine.key)])
    }
    timings[engine.key] = Number(process.hrtime.bigint() - t0) / 1e9
    console.log(`   ${engine.key}: ${timings[engine.key].toFixed(2)} s`)
  }
}

// -- 3. evaluate -------------------------------------------------------------

const versions = {
  ruby: String(rubyVersion),
  ts: String(tsVersion),
  rust: String(rustVersion),
  naive: committedScore(ENGINES[3]).engine.version,
}
const evalPath = (key) => path.join(outDir, `evaluated-${key}.json`)

if (!disabled('evaluate')) {
  for (const engine of ENGINES) {
    console.log(`== evaluate: ${engine.key} ${versions[engine.key]}`)
    const committed = committedScore(engine)
    const args = [
      'scripts/evaluate-benchmark.mjs',
      '--dataset', datasetPath,
      '--predictions', predPath(engine.key),
      '--submitter', committed.submitter,
      '--engine', committed.engine.name,
      '--engine-version', versions[engine.key],
      '--engine-language', committed.engine.language,
      '--engine-url', committed.engine.url,
      '--out', evalPath(engine.key),
    ]
    if (committed.notes) args.push('--notes', committed.notes)
    run(process.execPath, args)
  }
}

if (dryRun) {
  console.log('[dry-run] assemble/spec/versionjson/staleness not run')
  process.exit(0)
}

// -- 4. assemble the score JSONs (with the hand-added throughput object) ----

function measuredWith(key) {
  if (key === 'ruby') return `${versions.ruby} (gem)`
  if (key === 'ts') return `${versions.ts} (npm)`
  if (key === 'rust') return versions.rust
  return 'naive-echo 1.0.0'
}

if (!disabled('assemble')) {
  const measuredAt = new Date().toISOString().slice(0, 10)
  for (const engine of ENGINES) {
    const evaluated = readJson(evalPath(engine.key))
    if (timings[engine.key] === undefined) usage(`no timing for ${engine.key} (run the probes first)`)
    const seconds = Math.round(timings[engine.key] * 1000) / 1000
    const out = {}
    for (const k of ['score_schema', 'submitter', 'engine', 'dataset', 'evaluated', 'metrics', 'per_flavor']) {
      out[k] = evaluated[k]
    }
    if (evaluated.notes) out.notes = evaluated.notes
    out.evaluator = evaluated.evaluator
    out.throughput = {
      rows_per_second: Math.round(rows / seconds),
      rows,
      seconds,
      measured_with: measuredWith(engine.key),
      measured_at: measuredAt,
      harness: HARNESS[engine.key],
    }
    fs.writeFileSync(path.join(SCORES, engine.file), JSON.stringify(out, null, 2) + '\n')
    const m = out.metrics
    console.log(
      `${engine.key.padEnd(6)} EM ${(m.canonical_exact_match * 100).toFixed(2)}% ` +
      `F1 ${(m.component_f1 * 100).toFixed(2)}% URN ${(m.urn_accuracy * 100).toFixed(2)}% ` +
      `rejection ${(m.rejection_accuracy * 100).toFixed(2)}% rows/s ${out.throughput.rows_per_second}`,
    )
  }
}

// -- 5. benchmark.spec.ts ruby version needle -------------------------------

function updateSpecNeedle(version) {
  const file = path.join(ROOT, 'src', '__tests__', 'benchmark.spec.ts')
  const source = fs.readFileSync(file, 'utf8')
  const re = /('PubID \(ts\)',\s*\n\s*')([^']+)(')/
  const match = source.match(re)
  if (!match) usage(`benchmark.spec.ts: the ruby version needle after 'PubID (ts)' was not found`)
  if (match[2] === version) {
    console.log(`benchmark.spec.ts: needle already '${version}'`)
    return
  }
  if (!dryRun) fs.writeFileSync(file, source.replace(re, `$1${version}$3`))
  console.log(`benchmark.spec.ts: needle '${match[2]}' -> '${version}'`)
}
if (!disabled('spec')) {
  console.log('== spec needle')
  updateSpecNeedle(versions.ruby)
}

// -- 6. pubid-version.json ---------------------------------------------------

function updatePubidVersion(version) {
  const file = path.join(ROOT, 'src', 'data', 'pubid-version.json')
  const next = { version, fetched_at: new Date().toISOString() }
  if (!dryRun) fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`)
  console.log(`pubid-version.json: version ${version}`)
}
if (!disabled('versionjson')) {
  console.log('== pubid-version.json')
  updatePubidVersion(versions.ruby)
}

// -- 7. staleness check ------------------------------------------------------

if (!disabled('staleness')) {
  console.log('== staleness')
  run(process.execPath, ['scripts/check-benchmark-staleness.mjs'])
}

console.log(`refresh-benchmark: done (dataset ${datasetName}, ${rows ?? '?'} rows)`)
