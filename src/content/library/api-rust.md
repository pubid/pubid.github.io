---
title: "API Reference — Rust (pubid)"
description: "The Rust API of the pubid crate (pubid-rs): the crate layout, the entry points, the resolver, the document graph and the CLI — with the full rustdoc on docs.rs."
---

# API Reference — Rust (pubid)

The Rust implementation is the `pubid` crate
([pubid-rs](https://github.com/pubid/pubid-rs)) — the library, the
`pubid` CLI and the `pubid-mcp` server in one published crate. Unlike
the Ruby (YARD) and TypeScript (TypeDoc) references, the complete Rust
reference is not assembled into this site at build time: it is the
rustdoc published with the crate, at
[`pubid` on docs.rs](https://docs.rs/pubid). This page records the
crate's surface — what is exported, where — as the map to that
reference.

## Install

```bash
cargo add pubid                  # the library
cargo install pubid              # the `pubid` CLI (the default `cli` feature)
cargo install pubid --features mcp   # also the `pubid-mcp` server
```

Features: `cli` (default) builds the `pubid` binary; `mcp` builds
`pubid-mcp`; the remaining workspace crates (conformance,
differential, worker-resolver, pubid-wasm) are not published.

## Crate root

The root re-exports the entry points; the full rustdoc has every
signature.

| Item | Signature | What it does |
|---|---|---|
| `implemented_flavors()` | `fn() -> BTreeSet<&'static str>` | the ported flavor names (the `pubid flavors` list) |
| `flavor_impl(name)` | `fn(&str) -> Option<&'static dyn FlavorImpl>` | the flavor implementation, or `None` when not ported |
| `FlavorImpl::parse` | `fn(&self, input: &str) -> Result<Identifier>` | parse an input spelling (the trait in `pubid::conformance`) |
| `Identifier` | `pubid::conformance::Identifier` | the parsed identifier enum — `to_hash()`, `to_human()`, `to_urn() -> Option<String>`, `from_hash(&Value)` |
| `<Flavor>Identifier` | e.g. `pubid::DoiIdentifier`, `IetfIdentifier`, `NemaIdentifier` | the typed per-flavor identifier (`parse`, `from_hash`, `to_hash`, `to_human`, `to_urn`) |
| `detect_identifier(input)` | `fn(&str) -> Result<(String, Identifier), ResolveError>` | the accepting flavor + identifier (ambiguous inputs are an error naming the candidates) |
| `accepting_flavors(input)` | `fn(&str) -> Vec<&'static str>` | every ported flavor whose grammar accepts the input |
| `resolve(input, flavor)` | `fn(&str, Option<&str>) -> Result<Resolved, ResolveError>` | the canonical publisher URL, alternates, attested DOI and source |
| `chain(input, flavor)` | `fn(&str, Option<&str>) -> Result<Chain, ResolveError>` | the live-edition chain over the document graph |
| `resolver_table()` / `resolver_version()` | `&'static ResolverTable` / `&'static str` | the attested publisher-URL table and its version |
| `graph_table()` / `graph_version()` / `graph_entry_count()` | the document-graph dataset | the graph the `chain` walks |
| `flavor_artifact(flavor)` / `load_artifact(path)` | `Option<Result<&'static PargArtifact>>` / `Result<PargArtifact>` | the embedded, checksum-verified PARG envelopes |
| `VENDORED_FLAVORS` | `&[&str]` | the flavors with a vendored artifact |
| `Error`, `Result` | `pubid::error` | the error type (an artifact that fails verification never loads) |

`Resolved` carries `flavor`, `type_tag`, `url`, `alternates`, `doi`,
`doi_url` and `source`. `Chain` carries the origin's `hash`, the
`relations` the identifier states, the attested `incoming` edges, the
ordered `chain` walk and the `current` edition.

### Modules

`pubid::conformance` (the corpus wire contract, the runner and the
`Identifier`/`FlavorImpl` types), `pubid::resolver` (resolve),
`pubid::graph` (the live-edition chain), `pubid::relation` (the
relation edges: `AMENDS`, `CONSOLIDATES`, `REVISES`, `SUPERSEDES`),
`pubid::artifact` (the embedded envelopes), `pubid::bound` (the
bound-hash readers), `pubid::generators` (the generator-surface
helpers), `pubid::mcp` (feature `mcp`), and one module per ported flavor — `doi`,
`ietf`, `amca`, …, `nema`, `nesc`, `ire` — re-exported from the root as
the typed `*Identifier` types.

## Example

```rust
use pubid::conformance::Identifier;
use pubid::{flavor_impl, resolve};

let ietf = flavor_impl("ietf").expect("ported flavor");
let id: Identifier = ietf.parse("RFC 9110").expect("parse");
assert_eq!(id.to_human(), "RFC 9110");
assert_eq!(id.to_urn().as_deref(), Some("urn:ietf:rfc:9110"));

let resolved = resolve("RFC 9110", None).expect("resolve");
assert_eq!(resolved.url, "https://www.rfc-editor.org/rfc/rfc9110.html");
```

## Binaries

- `pubid` — the CLI (`parse`, `urn`, `detect`, `resolve`, `chain`,
  `flavors`, `smoke`); see [Quick Start — Rust](/library/quick-start-rust).
- `pubid-mcp` — the Model Context Protocol server (feature `mcp`); see
  [the MCP server](/library/mcp).

## See Also

- [`pubid` on docs.rs](https://docs.rs/pubid) — the full rustdoc
- [Quick Start — Rust](/library/quick-start-rust)
- [The MCP server](/library/mcp) and [the resolver HTTP service](/library/resolver)
- [API Reference — Ruby](/library/api-reference-ruby) and [API Reference — TypeScript](/library/api-reference-ts)
