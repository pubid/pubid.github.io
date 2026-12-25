#!/usr/bin/env node
// Benchmark staleness check (issue #62): compare the committed benchmark
// dataset's corpus commit (public/benchmark/dataset/manifest.json) against
// the current pubid-testsuite main HEAD, and warn when the dataset was
// exported from an older corpus.
//
// Usage:
//   node scripts/check-benchmark-staleness.mjs [--strict] [--json]
//
// Exit codes:
//   0  fresh, or stale in warn-only mode (the default)
//   1  stale with --strict (for a hard gate)
//   2  usage / setup error (manifest missing, network failure)
//
// Env: GITHUB_TOKEN (optional — lifts the GitHub API rate limit) and
// CI=true to emit GitHub Actions ::warning:: annotations.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const strict = args.includes('--strict')
const asJson = args.includes('--json')

const manifestPath = path.join(ROOT, 'public', 'benchmark', 'dataset', 'manifest.json')
if (!fs.existsSync(manifestPath)) {
  console.error(`benchmark manifest not found: ${manifestPath}`)
  process.exit(2)
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
const pinned = manifest.corpus?.commit
if (!pinned) {
  console.error('manifest.json carries no corpus.commit')
  process.exit(2)
}

const API = 'https://api.github.com/repos/pubid/pubid-testsuite/commits/main'
const headers = { 'User-Agent': 'pubid-site-benchmark-staleness', Accept: 'application/vnd.github+json' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

let remote
try {
  const res = await fetch(API, { headers })
  if (!res.ok) throw new Error(`GitHub API ${res.status}`)
  remote = await res.json()
} catch (error) {
  console.error(`could not read pubid-testsuite main: ${error.message}`)
  process.exit(2)
}

const head = remote.sha
const headShort = head.slice(0, 8)
const pinnedShort = pinned.slice(0, 8)
const stale = head !== pinned
const behind = (remote.commit?.message ?? '').split('\n')[0]

const report = {
  stale,
  pinned,
  pinned_short: pinnedShort,
  dataset: manifest.dataset,
  dataset_rows: manifest.rows?.total,
  dataset_flavors: manifest.flavors,
  testsuite_main: head,
  testsuite_main_short: headShort,
  testsuite_main_subject: behind,
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
} else if (stale) {
  const msg =
    `Benchmark dataset ${manifest.dataset} was exported from pubid-testsuite ` +
    `${pinnedShort}; testsuite main is ${headShort} (${behind}). ` +
    `Refresh per README "Benchmark refresh" (issue #62).`
  console.log(msg)
  if (process.env.CI) console.log(`::warning::${msg}`)
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### Benchmark dataset is stale\n\n${msg}\n`,
    )
  }
} else {
  console.log(`Benchmark dataset is fresh: ${manifest.dataset} matches pubid-testsuite main ${headShort}.`)
}

process.exit(stale && strict ? 1 : 0)
