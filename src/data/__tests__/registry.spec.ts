import { describe, it, expect } from 'vitest'
import { publishers, getPublisher, getPublishersByCategory,
  internationalPublishers, regionalPublishers,
  nationalPublishers, industryPublishers } from '~/data'
import type { Publisher, Category } from '~/data/types'

// Registry invariants — these MUST hold for the site to function.

describe('registry', () => {
  it('contains exactly the expected publisher count', () => {
    // 44 = 38 (37 post-Astro-cutover baseline + CalConnect, 2026-07-16)
    // + 6 flavors ported from the pubid 2 registry (doi, evs, gb, isbn,
    // omg, un — 2026-11). 3GPP already had a page (flavor key "tgpp").
    // + 2 new pubid 2.0.44 flavors (eu, arxiv — pubid#752/#753, 2026-11).
    // + the pubid 2.0.48 WMO flavor (pubid#763, 2026-11).
    // + 8 flavors the gem registered but the site lacked (issue #64, 2026-12):
    //   bsh, nema, niso and the five PFS-compiled twins (bsi_pfs, cen_pfs,
    //   doi_pfs, etsi_pfs, calconnect_pfs) — one site page per gem flavor key.
    expect(publishers).toHaveLength(55)
  })

  it('publishers are sorted alphabetically by flavor', () => {
    const flavors = publishers.map(p => p.flavor)
    // The registry sorts with localeCompare (see registry.ts); the same
    // comparator here, since the underscore keys of the PFS twins
    // (issue #64) order differently under the default code-unit sort.
    const sorted = [...flavors].sort((a, b) => a.localeCompare(b))
    expect(flavors).toEqual(sorted)
  })

  it('every flavor is unique', () => {
    const flavors = publishers.map(p => p.flavor)
    expect(new Set(flavors).size).toBe(flavors.length)
  })

  it('every category is represented', () => {
    const categories = new Set(publishers.map(p => p.category))
    expect(categories).toEqual(new Set<Category>(['international', 'regional', 'national', 'industry']))
  })

  it('category filters partition the registry', () => {
    // MECE check: every publisher appears in exactly one category filter.
    const combined = [
      ...internationalPublishers,
      ...regionalPublishers,
      ...nationalPublishers,
      ...industryPublishers,
    ]
    expect(combined).toHaveLength(publishers.length)
    expect(new Set(combined.map(p => p.flavor)).size).toBe(publishers.length)
  })
})

describe('getPublisher', () => {
  it('returns the publisher for a known flavor', () => {
    const iso = getPublisher('iso')
    expect(iso).toBeDefined()
    expect(iso?.name).toBe('ISO')
  })

  it('returns undefined for an unknown flavor', () => {
    expect(getPublisher('nonexistent')).toBeUndefined()
  })

  it('handles hyphenated flavor names (cen-cenelec)', () => {
    const cen = getPublisher('cen-cenelec')
    expect(cen).toBeDefined()
    expect(cen?.name).toBe('CEN-CENELEC')
  })
})

describe('getPublishersByCategory', () => {
  it('filters by category correctly', () => {
    const intl = getPublishersByCategory('international')
    expect(intl.length).toBeGreaterThan(0)
    expect(intl.every(p => p.category === 'international')).toBe(true)
  })
})
