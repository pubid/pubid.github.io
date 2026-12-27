import { describe, it, expect } from 'vitest'
import { ENGINES, MATRIX, COVERAGE, COUNTS, FLAVORS } from '~/data/implementations'

// The implementations matrix is derived data (issue #70): each engine's
// flavor list is a hand-read snapshot of that engine's own registry, taken at
// the commit recorded in ENGINES. Those registries live in the engine
// repositories (`lib/pubid/<flavor>/`, `src/flavors/<flavor>/`,
// `crates/pubid-core/src/conformance.rs`, `data/parg/<flavor>.json`) — the site
// reads none of them at build time, so there is no independent source in this
// repository to check the snapshot against.
//
// These invariants therefore check the *derivation*, not the snapshot. An
// earlier version restated the counts and the gap flavors here as literals,
// which re-pinned the same numbers in a second place: every legitimate re-pin
// (the workflow the data file's header documents — re-read the registry, move
// the pin, update the list) turned the suite red without catching a single
// wrong cell. The snapshot is reviewed in the re-pin PR; this file keeps the
// shapes derived from it honest.

const ALL_KEYS = ['ruby', 'ts', 'rust', 'grammar'] as const
const ENGINE_KEYS = ['ruby', 'ts', 'rust'] as const

describe('implementations matrix data', () => {
  it('has one engine pin per column', () => {
    expect(ENGINES.map(e => e.key)).toEqual(['ruby', 'ts', 'rust', 'grammar'])
    for (const e of ENGINES) {
      expect(e.ref).toMatch(/^[0-9a-f]{8}$|^[0-9.]+$/)
      expect(e.repo).toMatch(/^https:\/\/github\.com\/pubid\//)
      expect(e.source.length).toBeGreaterThan(0)
    }
  })

  it('the grammar pin is the gem commit the Ruby registry was read at', () => {
    // Both columns come from one read of the gem: `lib/pubid/<flavor>/` for
    // the registry, `data/parg/<flavor>.json` for the baked artifacts. A
    // re-pin that moves one and not the other is incoherent provenance.
    const ruby = ENGINES.find(e => e.key === 'ruby')!
    const grammar = ENGINES.find(e => e.key === 'grammar')!
    expect(grammar.repo).toBe(ruby.repo)
    expect(grammar.ref).toBe(ruby.ref)
    expect(grammar.version).toBe(ruby.version)
  })

  it('rows are the sorted union of every engine list', () => {
    const sorted = [...FLAVORS].sort((a, b) => a.localeCompare(b))
    expect(FLAVORS).toEqual(sorted)
    expect(new Set(FLAVORS).size).toBe(FLAVORS.length)
    expect(MATRIX).toHaveLength(FLAVORS.length)
    expect(MATRIX.every(r => r.ruby || r.ts || r.rust || r.grammar)).toBe(true)
  })

  it('counts, coverage sets and matrix columns are one story', () => {
    // COUNTS is the list lengths, COVERAGE the sets, MATRIX the cells. All
    // three are derived from the same lists, so they must agree — this is
    // what catches a list edited without its derived shapes following.
    for (const key of ALL_KEYS) {
      expect(COUNTS[key], key).toBe(COVERAGE[key].size)
      expect(COUNTS[key], key).toBe(MATRIX.filter(row => row[key]).length)
      expect(COUNTS[key], key).toBeGreaterThan(0)
    }
    const union = new Set<string>(ALL_KEYS.flatMap(key => [...COVERAGE[key]]))
    expect(FLAVORS).toEqual([...union].sort((a, b) => a.localeCompare(b)))
    // The engines proper are the three implementations; grammar is the
    // substrate they load, and it is the widest column by construction.
    for (const key of ENGINE_KEYS) {
      expect(COUNTS[key], key).toBeLessThanOrEqual(COUNTS.grammar)
    }
  })

  it('every engine is a subset of the grammar artifacts', () => {
    // The baked grammar is the shared substrate: every flavor any engine
    // carries has an artifact.
    for (const row of MATRIX) {
      if (row.ruby || row.ts || row.rust) expect(row.grammar, row.flavor).toBe(true)
    }
  })

  it('the gem-only flavor the page names is a fact of the data', () => {
    // src/pages/implementations.astro states that the `bsh` artifact is
    // gem-vendored only so far. In matrix terms that is: carried by the gem's
    // registry and its baked artifacts, by no other engine. This one is pinned
    // rather than derived because the rendered prose asserts it — when `bsh`
    // is ported to another engine, the sentence and this test change together.
    const bsh = MATRIX.find(r => r.flavor === 'bsh')!
    expect(bsh.ruby).toBe(true)
    expect(bsh.grammar).toBe(true)
    expect(bsh.ts).toBe(false)
    expect(bsh.rust).toBe(false)
  })
})
