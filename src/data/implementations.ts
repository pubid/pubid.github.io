// Implementations matrix — which engine covers which flavor (issue #70).
//
// Derived from each engine's own flavor registry, read at the pinned main
// commit recorded in `ENGINES` below (2027-01-02: read at 2.0.121 / 0.1.130 / 0.1.16):
//
//   ruby    — pubid/pubid       lib/pubid/<flavor>/            (the gem's registered flavors)
//   ts      — pubid/pubid-ts    src/flavors/<flavor>/          (the TS flavor modules)
//   rust    — pubid/pubid-rs    crates/pubid-core/src/conformance.rs (the `flavor_impls!` table)
//   grammar — the baked PARG artifact vendored in the gem      (data/parg/<flavor>.json)
//
// A cell is present when the engine's registry carries the flavor. Coverage
// is the registry fact; accuracy on the corpus is what the benchmark
// measures (see /benchmark). Do not toggle a cell by hand — re-read the
// registry at a new pin and update the list and the pin together.

export interface EnginePin {
  /** Short column key. */
  key: 'ruby' | 'ts' | 'rust' | 'grammar'
  /** Column heading. */
  name: string
  /** Implementation language (or "PARG" for the shared baked grammar). */
  language: string
  /** Upstream repository. */
  repo: string
  /** Pinned main commit the flavor list was read from (8-char prefix). */
  ref: string
  /** The release the pin was taken at, where the repo tags one. */
  version?: string
  /** Where in the repository the list lives. */
  source: string
}

/** The pinned engine metadata — the provenance line the matrix renders. */
export const ENGINES: EnginePin[] = [
  { key: 'ruby', name: 'Ruby', language: 'Ruby', repo: 'https://github.com/pubid/pubid', ref: '15435bf8', version: '2.0.121', source: 'lib/pubid/<flavor>/' },
  { key: 'ts', name: 'TypeScript', language: 'TypeScript', repo: 'https://github.com/pubid/pubid-ts', ref: 'b74f608d', version: '0.1.130', source: 'src/flavors/<flavor>/' },
  { key: 'rust', name: 'Rust', language: 'Rust', repo: 'https://github.com/pubid/pubid-rs', ref: '4debe83b', version: '0.1.16', source: 'crates/pubid-core/src/conformance.rs' },
  { key: 'grammar', name: 'Grammar', language: 'PARG', repo: 'https://github.com/pubid/pubid', ref: '15435bf8', version: '2.0.121', source: 'data/parg/<flavor>.json — the baked PARG artifacts (sources: pubid-grammar)' },
]

const RUBY = [ // 59
  "aami", "adobe", "aia", "amca", "ansi", "api", "arxiv", "asd_stan", "ashrae", "asme", "astm",
  "bipm", "bsh", "bsi", "bsi_pfs", "calconnect", "calconnect_pfs", "ccsds", "cen_cenelec",
  "cen_pfs", "cie", "csa", "doi", "doi_pfs", "easc", "ecma", "etsi", "etsi_pfs", "eu", "evs",
  "gb", "gost", "iala", "iana", "idf", "iec", "ieee", "ietf", "iho", "isbn", "iso", "itu",
  "jcgm", "jis", "nema", "niso", "nist", "oasis", "ogc", "oiml", "omg", "plateau", "sae", "tgpp",
  "ul", "un", "w3c", "wmo", "xsf",
] as const

const TS = [ // 56
  "aami", "aia", "amca", "ansi", "api", "arxiv", "asd_stan", "ashrae", "asme", "astm", "bipm",
  "bsi", "bsi_pfs", "calconnect", "calconnect_pfs", "ccsds", "cen_cenelec", "cen_pfs", "cie",
  "csa", "doi", "doi_pfs", "easc", "ecma", "etsi", "etsi_pfs", "eu", "evs", "gb", "gost", "iala",
  "iana", "idf", "iec", "ieee", "ietf", "iho", "isbn", "iso", "itu", "jcgm", "jis", "nema",
  "nist", "oasis", "ogc", "oiml", "omg", "plateau", "sae", "tgpp", "ul", "un", "w3c", "wmo",
  "xsf",
] as const

const RUST = [ // 59
  "aami", "adobe", "aia", "amca", "ansi", "api", "arxiv", "asd_stan", "ashrae", "asme", "astm",
  "bipm", "bsi", "bsi_pfs", "calconnect", "calconnect_pfs", "ccsds", "cen_cenelec", "cen_pfs",
  "cie", "csa", "doi", "doi_pfs", "easc", "ecma", "etsi", "etsi_pfs", "eu", "evs", "gb", "gost",
  "iala", "iana", "idf", "iec", "ieee", "ietf", "iho", "ire", "isbn", "iso", "itu", "jcgm",
  "jis", "nema", "nesc", "nist", "oasis", "ogc", "oiml", "omg", "plateau", "sae", "tgpp", "ul",
  "un", "w3c", "wmo", "xsf",
] as const

const GRAMMAR = [ // 62 — the baked PARG artifacts the gem loads (data/parg/<flavor>.json at 2.0.121)
  "aami", "adobe", "aia", "aiee", "amca", "ansi", "api", "arxiv", "asd_stan", "ashrae", "asme",
  "astm", "bipm", "bsh", "bsi", "bsi_pfs", "calconnect", "calconnect_pfs", "ccsds",
  "cen_cenelec", "cen_pfs", "cie", "csa", "doi", "doi_pfs", "easc", "ecma", "etsi", "etsi_pfs",
  "eu", "evs", "gb", "gost", "iala", "iana", "idf", "iec", "ieee", "ietf", "iho", "ire", "isbn",
  "iso", "itu", "jcgm", "jis", "nema", "nesc", "niso", "nist", "oasis", "ogc", "oiml", "omg",
  "plateau", "sae", "tgpp", "ul", "un", "w3c", "wmo", "xsf",
] as const


/** Every flavor any engine registers, sorted — the matrix rows. */
export const FLAVORS: string[] = Array.from(
  new Set<string>([...RUBY, ...TS, ...RUST, ...GRAMMAR]),
).sort((a, b) => a.localeCompare(b))

/** Per-engine flavor sets for O(1) cell lookups. */
export const COVERAGE: Record<EnginePin['key'], Set<string>> = {
  ruby: new Set(RUBY),
  ts: new Set(TS),
  rust: new Set(RUST),
  grammar: new Set(GRAMMAR),
}

/** One matrix row. */
export interface MatrixRow {
  flavor: string
  ruby: boolean
  ts: boolean
  rust: boolean
  grammar: boolean
}

export const MATRIX: MatrixRow[] = FLAVORS.map(flavor => ({
  flavor,
  ruby: COVERAGE.ruby.has(flavor),
  ts: COVERAGE.ts.has(flavor),
  rust: COVERAGE.rust.has(flavor),
  grammar: COVERAGE.grammar.has(flavor),
}))

export const COUNTS: Record<EnginePin['key'], number> = {
  ruby: RUBY.length,
  ts: TS.length,
  rust: RUST.length,
  grammar: GRAMMAR.length,
}
