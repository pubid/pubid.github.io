import { describe, it, expect } from 'vitest'
import { ENGINES, MATRIX, COUNTS, FLAVORS } from '~/data/implementations'

// The implementations matrix is derived data (issue #70): each engine's
// flavor list is read from its registry at the pinned commit in ENGINES.
// These invariants keep the derivation honest.

describe('implementations matrix data', () => {
  it('has one engine pin per column', () => {
    expect(ENGINES.map(e => e.key)).toEqual(['ruby', 'ts', 'rust', 'grammar'])
    for (const e of ENGINES) {
      expect(e.ref).toMatch(/^[0-9a-f]{8}$|^[0-9.]+$/)
      expect(e.repo).toMatch(/^https:\/\/github\.com\/pubid\//)
      expect(e.source.length).toBeGreaterThan(0)
    }
  })

  it('rows are the sorted union of every engine list', () => {
    const sorted = [...FLAVORS].sort((a, b) => a.localeCompare(b))
    expect(FLAVORS).toEqual(sorted)
    expect(new Set(FLAVORS).size).toBe(FLAVORS.length)
    expect(MATRIX).toHaveLength(FLAVORS.length)
    expect(MATRIX.every(r => r.ruby || r.ts || r.rust || r.grammar)).toBe(true)
  })

  it('engine counts match the documented pins (2026-12-25)', () => {
    // ruby 55 (pubid 2.0.95), ts 52, rust 30, grammar 58; 58 flavors in all.
    expect(COUNTS).toEqual({ ruby: 55, ts: 52, rust: 30, grammar: 58 })
    expect(FLAVORS).toHaveLength(58)
  })

  it('every engine is a subset of the grammar artifacts', () => {
    // The baked grammar is the shared substrate: every flavor any engine
    // carries has an artifact.
    for (const row of MATRIX) {
      if (row.ruby || row.ts || row.rust) expect(row.grammar, row.flavor).toBe(true)
    }
  })

  it('the named coverage gaps are facts of the data, not prose drift', () => {
    // Ruby leads on adobe, bsh, niso; ire/nesc are Rust-only; aiee is
    // grammar-only.
    for (const flavor of ['adobe', 'bsh', 'niso']) {
      const row = MATRIX.find(r => r.flavor === flavor)!
      expect(row.ruby, flavor).toBe(true)
      expect(row.ts, flavor).toBe(false)
      expect(row.rust, flavor).toBe(false)
    }
    for (const flavor of ['ire', 'nesc']) {
      const row = MATRIX.find(r => r.flavor === flavor)!
      expect(row.rust, flavor).toBe(true)
      expect(row.ruby, flavor).toBe(false)
    }
    const aiee = MATRIX.find(r => r.flavor === 'aiee')!
    expect(aiee.grammar).toBe(true)
    expect(aiee.ruby || aiee.ts || aiee.rust).toBe(false)
  })
})
