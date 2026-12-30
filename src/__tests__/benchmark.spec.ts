import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// The identifier-parsing benchmark (site issue #47): the committed
// dataset manifest must agree with the served pages, and the built
// protocol + leaderboard pages must carry the load-bearing content.

const ROOT = process.cwd()

describe('benchmark: dataset + manifest', () => {
  const manifestPath = join(ROOT, 'public', 'benchmark', 'dataset', 'manifest.json')

  it('manifest exists', () => {
    expect(existsSync(manifestPath)).toBe(true)
  })

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

  it('manifest schema is pubid-benchmark/manifest@1', () => {
    expect(manifest.schema).toBe('pubid-benchmark/manifest@1')
  })

  it('manifest pins the corpus commit and dataset sha256', () => {
    expect(manifest.corpus.repo).toBe('pubid/pubid-testsuite')
    expect(manifest.corpus.commit).toMatch(/^[0-9a-f]{40}$/)
    expect(manifest.sha256).toMatch(/^[0-9a-f]{64}$/)
    expect(manifest.dataset).toBe(
      `pubid-benchmark-${manifest.corpus.commit.slice(0, 7)}.jsonl`,
    )
  })

  it('dataset file exists next to the manifest', () => {
    expect(existsSync(join(ROOT, 'public', 'benchmark', 'dataset', manifest.dataset))).toBe(true)
  })

  it('row counts cover 57 flavors with parse and reject rows', () => {
    expect(manifest.flavors).toBe(57)
    expect(manifest.rows.parse).toBeGreaterThan(140_000)
    expect(manifest.rows.reject).toBeGreaterThan(0)
    expect(manifest.rows.total).toBe(manifest.rows.parse + manifest.rows.reject)
    expect(Object.keys(manifest.per_flavor)).toHaveLength(57)
  })

  it('debt rows are excluded and counted, never silently dropped', () => {
    expect(manifest.excluded.debt).toBeGreaterThan(0)
    expect(manifest.excluded.normalization_pairs).toBeGreaterThan(0)
  })
})

describe('benchmark: built protocol page', () => {
  // The build must produce the protocol page carrying the metric
  // definitions, the versioned schemas and the DOI placeholder.
  const dist = join(process.cwd(), 'dist')

  const expectedContent = [
    'The identifier-parsing benchmark',
    'Canonical exact match',
    'Typed-component F1',
    'URN round-trip accuracy',
    'Rejection accuracy',
    'pubid-benchmark/score@1',
    'pubid-benchmark/manifest@1',
    'evaluate-benchmark.mjs',
    'iso.neg.international_standard.0001', // the negative row example
    '10.5281/zenodo.PUBID-BENCHMARK', // the DOI placeholder line
    'pubid/pubid-testsuite@',
    '/benchmark/leaderboard',
  ]

  for (const needle of expectedContent) {
    it(`dist/benchmark/index.html contains ${JSON.stringify(needle)}`, () => {
      const html = (() => {
        try {
          return readFileSync(join(dist, 'benchmark', 'index.html'), 'utf8')
        } catch {
          return null
        }
      })()
      expect(html, 'dist/benchmark/index.html must be built').not.toBeNull()
      expect(html).toContain(needle)
    })
  }
})

describe('benchmark: built leaderboard page', () => {
  const dist = join(process.cwd(), 'dist')

  it('leaderboard exists', () => {
    expect(existsSync(join(dist, 'benchmark', 'leaderboard', 'index.html'))).toBe(true)
  })

  const manifest = JSON.parse(
    readFileSync(join(ROOT, 'public', 'benchmark', 'dataset', 'manifest.json'), 'utf8'),
  )

  const html = (() => {
    try {
      return readFileSync(join(dist, 'benchmark', 'leaderboard', 'index.html'), 'utf8')
    } catch {
      return null
    }
  })()

  it('carries the dataset identity', () => {
    expect(html).not.toBeNull()
    expect(html).toContain(manifest.dataset)
    expect(html).toContain(manifest.corpus.commit.slice(0, 7))
  })

  it('ranks the three reference engine entries', () => {
    for (const needle of [
      'PubID (ruby) — the reference engine',
      'PubID (rust)',
      'PubID (ts)',
      '2.0.111',
    ]) {
      expect(html).toContain(needle)
    }
  })

  it('carries the reference engines scores to 4 decimals', () => {
    // The ruby reference canonical EM is not a perfect 1: the multi-
    // round alias rows are honest misses. Keep the exact committed
    // value pinned here so a drift in probes/dataset is caught.
    const ruby = JSON.parse(
      readFileSync(join(ROOT, 'src', 'data', 'benchmark', 'scores', 'pubid-ruby.json'), 'utf8'),
    )
    expect(html).toContain(`${(ruby.metrics.canonical_exact_match * 100).toFixed(4)}%`)
    // rust overall EM: partial coverage of the 32 ported flavors over
    // the full dataset denominators
    const rust = JSON.parse(
      readFileSync(join(ROOT, 'src', 'data', 'benchmark', 'scores', 'pubid-rust.json'), 'utf8'),
    )
    expect(html).toContain(`${(rust.metrics.canonical_exact_match * 100).toFixed(4)}%`)
  })

  it('carries the independent naive echo baseline (issue #73)', () => {
    const baseline = JSON.parse(
      readFileSync(join(ROOT, 'src', 'data', 'benchmark', 'scores', 'baseline-naive.json'), 'utf8'),
    )
    expect(baseline.score_schema).toBe('pubid-benchmark/score@1')
    expect(baseline.engine.name).toBe('naive-echo')
    // it answers every row (no coverage gap) and beats nothing
    expect(baseline.evaluated.attempted).toBe(baseline.evaluated.dataset_rows)
    expect(baseline.metrics.component_f1).toBe(0)
    expect(html).toContain('Independent baseline')
    expect(html).toContain('naive-echo')
  })

  it('carries the throughput column (issue #73)', () => {
    // The optional throughput field renders as a rows/s cell; the baseline
    // and the timed reference scores carry it, unmeasured ones show "—".
    expect(html).toContain('Throughput')
    expect(html).toContain('rows/s')
  })
})
