#!/usr/bin/env node
// The Rust engine probe: run pubid-rs (the `pubid` release binary)
// over the benchmark dataset and emit its predictions as a submission
// file (issue pubid/pubid.github.io#47, umbrella pubid#809).
//
//   cargo build --release -p pubid            # in the pubid-rs checkout
//   node scripts/probe-rust-benchmark.mjs \
//     --bin ../pubid-rs/target/release/pubid \
//     --dataset public/benchmark/dataset/<file>.jsonl \
//     --predictions /tmp/predictions-rust.jsonl
//
// The probe drives the CLI's `pubid batch` lane: ONE process for the
// whole dataset — stdin is a JSONL stream of {id, input, flavor} rows,
// stdout answers one JSON line per row ({id, ok, report} | {id, ok:
// false}; report is the same ParseReport `pubid parse --json` prints).
// The earlier lane spawned one `pubid parse` process per row, so the
// measured throughput was process startup + artifact load per row, not
// parse speed (pubid/pubid-rs: the batch subcommand). Flavors the
// binary does not implement get no prediction — the evaluator scores
// them as unattempted (a miss), which is the honest accounting for a
// partial engine. Version is stamped with --version.

import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const args = process.argv.slice(2)
function flag(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const bin = path.resolve(flag('--bin') ?? '../pubid-rs/target/release/pubid')
const dataset = path.resolve(flag('--dataset'))
const predictions = path.resolve(flag('--predictions'))
if (!fs.existsSync(bin) || !dataset) {
  console.error('usage: probe-rust-benchmark.mjs --bin <pubid> --dataset <file> --predictions <file>')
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

const lines = fs.readFileSync(dataset, 'utf8').split('\n').filter((l) => l.trim())
const rows = []
for (const line of lines) {
  const row = JSON.parse(line)
  if (!flavors.has(row.flavor)) { skipped += 1; continue }
  rows.push(row)
}

let pending = rows.length
let buf = ''
const child = spawn(bin, ['batch'], { stdio: ['pipe', 'pipe', 'pipe'] })
let childErr = ''
// Decode stdout as a UTF-8 stream, not per chunk: `buf += chunk` on raw
// Buffers calls toString() for each chunk independently, so a multi-byte
// character split across two pipe reads becomes U+FFFD (hit on the ™
// IEEE rows once the dataset grew past a pipe-buffer boundary).
child.stdout.setEncoding('utf8')
child.stderr.setEncoding('utf8')
child.stderr.on('data', (d) => { childErr += d })

child.stdout.on('data', (chunk) => {
  buf += chunk
  let idx
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx)
    buf = buf.slice(idx + 1)
    if (!line.trim()) continue
    const msg = JSON.parse(line)
    let pred
    if (msg.ok) {
      const report = msg.report
      pred = {
        id: msg.id,
        kind: 'parse',
        canonical: report.human,
        components: report.hash ?? {},
        urn: typeof report.urn === 'string' ? report.urn : null,
      }
      parseN += 1
    } else {
      pred = { id: msg.id, kind: 'reject' }
      rejectN += 1
    }
    out.write(JSON.stringify(pred) + '\n')
    pending -= 1
  }
})

const exitP = new Promise((resolve) => {
  child.on('close', (code) => resolve(code))
})

for (const row of rows) {
  child.stdin.write(JSON.stringify({ id: row.id, input: row.input, flavor: row.flavor }) + '\n')
}
child.stdin.end()

const code = await exitP
await new Promise((resolve) => out.end(resolve))
if (code !== 0) {
  console.error(`pubid batch exited ${code}: ${childErr.slice(0, 500)}`)
  process.exit(1)
}
if (pending !== 0) {
  console.error(`pubid batch answered ${rows.length - pending} of ${rows.length} rows`)
  process.exit(1)
}
console.error(
  `attempted ${parseN} parse + ${rejectN} reject rows ` +
  `(${skipped} rows skipped: flavor not ported)`,
)
