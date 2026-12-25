---
title: "Quick Start — Rust (pubid-rs)"
description: "Get started with the PubID Rust crate: cargo add pubid for the library, cargo install pubid for the CLI, and the pubid-mcp server. Parsers are baked PARG artifacts, checksum-verified at load."
---

# Quick Start — Rust

Get started with the PubID Rust crate (`pubid`,
[pubid-rs](https://github.com/pubid/pubid-rs)) in minutes. One crate,
three surfaces: `cargo add pubid` is the library, `cargo install pubid`
is the `pubid` CLI, and `cargo install pubid --features mcp` adds the
`pubid-mcp` server. Parsers are **baked PARG artifacts** — checksummed
envelopes embedded in the binary and verified at load — so there is no
artifact path or network call at runtime.

## Installation

```bash
cargo add pubid                # the library
cargo install pubid            # the `pubid` CLI
cargo install pubid --features mcp   # adds the `pubid-mcp` server
```

The published API reference is the rustdoc on docs.rs:
[`pubid` on docs.rs](https://docs.rs/pubid) — and the hand-written
[API Reference — Rust](/library/api-rust) page on this site.

## The CLI

```bash
pubid parse "RFC 9110"            # the typed report (hash, human, urn)
pubid parse "10.1000/182" --flavor doi --json
pubid urn "IHO B-12 2.0.3"        # the URN / MRN form
pubid detect "S-411 1.2.1"        # the ported flavors that accept it
pubid resolve "RFC 9110"          # the canonical publisher URL
pubid resolve "RFC 9110" --json   # url + alternates + doi + source
pubid chain "ISO 9001:2015"       # the live-edition chain over the document graph
pubid flavors                     # the ported flavor list
pubid smoke                       # vendored artifacts + slices, green?
```

Without `--flavor`, detection picks the flavor: the grammars decide
acceptance, and the leading-token rule orders the hits (a flavor whose
grammar anchors on the input's designator — `RFC` → ietf, `XEP` → xsf,
`ISBN` → isbn — outranks incidental generic parses; `detect` still
lists every accepting flavor honestly). An input several flavors
genuinely own (the IHO/WMO shared S-numbers, say) needs `--flavor`.

Exit codes mirror the wasm verdict classes:

| code | class | meaning |
| ---: | ----- | ------- |
| 0 | parse_ok | the command succeeded |
| 1 | invalid | the flavor's grammar or semantics rejected the input (or `urn` named a flavor that emits no URN) |
| 2 | unknown_flavor | the named flavor is not ported, or the input is ambiguous across flavors; clap usage errors exit 2 too |
| 3 | artifact | a PARG envelope failed to load or verify |
| 4 | unmapped | `resolve` parsed the input but the resolver table carries no attested mapping |

## The library

```rust
use pubid::conformance::Identifier;
use pubid::{flavor_impl, implemented_flavors};

let ietf = flavor_impl("ietf").expect("ported flavor");
let id: Identifier = ietf.parse("RFC 9110").expect("parse");

assert_eq!(id.to_human(), "RFC 9110");
assert_eq!(id.to_urn().as_deref(), Some("urn:ietf:rfc:9110"));
let hash = id.to_hash();   // the canonical _type-tagged record
```

`implemented_flavors()` returns the ported flavor names (the same list
`pubid flavors` prints) — `pubid-rs` carries 30 of the fleet's flavors
today, see the [implementations matrix](/implementations).

The per-flavor identifier types are exported at the crate root for
typed field access:

```rust
use pubid::DoiIdentifier;

let doi = DoiIdentifier::parse("doi:10.1000/182").expect("parse");
assert_eq!(doi.prefix, "10.1000");
assert_eq!(doi.suffix, "182");
assert_eq!(doi.to_human(), "doi:10.1000/182");
assert_eq!(doi.to_urn(), "urn:doi");

let hash = doi.to_hash();
let rebuilt = DoiIdentifier::from_hash(&hash).expect("from_hash");
assert_eq!(rebuilt.to_hash(), hash);
```

The resolver and the document graph are functions of the crate:

```rust
use pubid::{chain, detect_identifier, resolve};

let (flavor, id) = detect_identifier("RFC 9110").expect("detect");
let resolved = resolve("RFC 9110", None).expect("resolve");
assert_eq!(resolved.url, "https://www.rfc-editor.org/rfc/rfc9110.html");

let walk = chain("ISO 9001:2015", None).expect("chain");
```

A resolve against a flavor the table cannot attest is `ResolveError`
(the CLI's exit 4) — the table never invents a link; see
[the resolver endpoint page](/library/resolver) for the HTTP shape of
the same contract.

## The wasm target and the MCP server

The crate compiles to wasm for the site's [playground](/playground)
(crates/pubid-wasm — `pubid_parse`, `pubid_try_parse`, `pubid_detect`,
`pubid_flavors`, `pubid_examples`, `pubid_artifacts`). The MCP server
(`pubid-mcp`) exposes the same contract as Model Context Protocol
tools — see [the MCP server page](/library/mcp).

## Next Steps

- [API Reference — Rust](/library/api-rust) and [`pubid` on docs.rs](https://docs.rs/pubid)
- [Implementations matrix](/implementations) — which engine carries which flavor
- [The MCP server](/library/mcp) and [the resolver HTTP service](/library/resolver)
- [Quick Start — Ruby](/library/quick-start) and [Quick Start — TypeScript](/library/quick-start-ts)
