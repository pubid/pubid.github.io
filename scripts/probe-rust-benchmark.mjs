#!/usr/bin/env node
// The Rust engine probe: run pubid-rs (the pubid-cli release binary)
// over the benchmark dataset and emit its predictions as a submission
// file (issue pubid/pubid.github.io#47, umbrella pubid#809).
//
//   cargo build --release -p pubid-cli        # in the pubid-rs checkout
//   node scripts/probe-rust-benchmark.mjs \
//     --bin ../pubid-rs/target/release/pubid-cli \
//     --dataset public/benchmark/dataset/<file>.jsonl \
//     --predictions /tmp/predictions-rust.jsonl
//
// The CLI parses ONE identifier per invocation
// (`pubid-cli parse <input> --flavor <flavor> --json` ->
//  {input, flavor, type, hash, human, urn, urn_scheme}; the input is
// the sole positional argument and the flavor an option since the
// relations-mirror round); rows are dispatched to a worker pool, each
// worker a child process. Flavors the binary does not implement get no
// prediction — the evaluator scores them as unattempted (a miss), which
// is the honest accounting for a partial engine. Version is stamped
// with --version.

import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { spawn } from 'node:child_process'

const args = process.argv.slice(2)
function flag(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const bin = path.resolve(flag('--bin') ?? '../pubid-rs/target/release/pubid-cli')
const dataset = path.resolve(flag('--dataset'))
const predictions = path.resolve(flag('--predictions'))
const concurrency = Number(flag('--concurrency') ?? 8)
if (!fs.existsSync(bin) || !dataset) {
  console.error('usage: probe-rust-benchmark.mjs --bin <pubid-cli> --dataset <file> --predictions <file>')
  process.exit(2)
}

function cli(...argv) {
  return new Promise((resolve) => {
    const child = spawn(bin, argv, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    child.stdout.on('data', (d) => { stdout += d })
    let stderr = ''
    child.stderr.on('data', (d) => { stderr += d })
    child.on('close', (code) => resolve({ code, stdout, stderr }))
  })
}

const flavorsOut = await cli('flavors')
const flavors = new Set(flavorsOut.stdout.trim().split(/\s+/).filter(Boolean))
console.error(`engine pubid-rs via ${bin}; flavors: ${[...flavors].join(' ')}`)

const out = fs.createWriteStream(predictions)
let parseN = 0
let rejectN = 0
let skipped = 0

// Worker pool: a fixed set of async workers pull lines from a shared
// cursor; each row is one `pubid-cli parse` child process.
const lines = fs.readFileSync(dataset, 'utf8').split('\n').filter((l) => l.trim())
let cursor = 0

async function worker() {
  while (true) {
    const i = cursor
    if (cursor >= lines.length) return
    cursor += 1
    const row = JSON.parse(lines[i])
    if (!flavors.has(row.flavor)) { skipped += 1; continue }
    let pred
    const r = await cli('parse', row.input, '--flavor', row.flavor, '--json')
    if (r.code === 0) {
      const report = JSON.parse(r.stdout)
      pred = {
        id: row.id,
        kind: 'parse',
        canonical: report.human,
        components: report.hash ?? {},
        urn: typeof report.urn === 'string' ? report.urn : null,
      }
      parseN += 1
    } else {
      pred = { id: row.id, kind: 'reject' }
      rejectN += 1
    }
    out.write(JSON.stringify(pred) + '\n')
  }
}

await Promise.all(Array.from({ length: concurrency }, worker))
out.end()
console.error(
  `attempted ${parseN} parse + ${rejectN} reject rows ` +
  `(${skipped} rows skipped: flavor not ported)`,
)
