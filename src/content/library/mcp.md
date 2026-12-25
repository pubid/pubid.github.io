---
title: "The MCP server (pubid-mcp)"
description: "pubid as Model Context Protocol tools: parse, validate, detect, resolve, render and chain standards identifiers from any MCP client over the official Rust MCP SDK, stdio transport."
---

# The MCP server (`pubid-mcp`)

pubid speaks the [Model Context Protocol](https://modelcontextprotocol.io)
so an AI agent can parse, validate, detect, resolve and render
standards identifiers as tools. The server ships in the `pubid` crate
(pubid-rs, feature `mcp`) — `pubid-mcp` — over the official Rust MCP
SDK (`rmcp`), stdio transport first. It is a thin protocol layer over
the same checksum-verified PARG artifacts the CLI, the library, the wasm
target and the HTTP resolver use: no grammar logic lives in the server,
and **every tool returns the same JSON shapes as the `pubid` CLI's
`--json` output** (one contract, four surfaces: CLI / MCP / wasm / HTTP).

## Install and configure

```bash
cargo install pubid --features mcp
```

An MCP client config serves it as a local tool server:

```json
{ "mcpServers": { "pubid": { "command": "pubid-mcp" } } }
```

## The tools

Seven read-only tools, every one returning its payload as the result's
`structuredContent` and as a text block:

| tool | arguments | returns |
|---|---|---|
| `pubid_parse` | `input`, `flavor?` | `{input, flavor, type, hash, human, urn, urn_scheme}` — the typed components (the `_type`-tagged canonical hash), the canonical human form and the URN |
| `pubid_urn` | `input`, `flavor?`, `scheme?` | `{input, flavor, type, urn, urn_scheme}` — `scheme` (`urn`\|`mrn`) demands the namespace class |
| `pubid_detect` | `input` | the accepting flavor names as a JSON array (empty means no ported flavor parses the input — not a failure) |
| `pubid_resolve` | `input`, `flavor?` | `{input, flavor, type, url, alternates, doi, doi_url, source}` — the canonical publisher URL, alternates and attested DOI |
| `pubid_chain` | `input`, `flavor?` | the live-edition chain over the document graph: `{input, flavor, type, hash, origin, relations, incoming, chain, current, graph_version}` |
| `pubid_flavors` | — | the ported flavor names as a JSON array (each valid for the `flavor` arguments above) |
| `pubid_validate` | `input`, `flavor?` | the `parse_ok` verdict: `{input, parse_ok: true, flavor}` or `{input, parse_ok: false, error_class, error, position}` |

Without a `flavor` argument, detection picks the flavor; an input
several ported flavors genuinely accept is an `ambiguous` error naming
the candidates (pass `flavor` to choose). `pubid_chain` answers an
empty chain for an input with no attested edges — an answer, not a
failure.

## The error contract

A rejected input is a **tool-level** error result (`is_error: true`)
whose JSON payload carries a stable `error_class`:

| `error_class` | meaning |
|---|---|
| `parse` | the grammar rejected the input |
| `invalid` | the flavor semantics rejected the bound result |
| `unknown_flavor` | the named flavor is not ported |
| `ambiguous` | several flavors accept, none owns the input — name one with `flavor` |
| `artifact` | a PARG envelope failed to load or verify |
| `unmapped` | parsed, but the resolver table carries no attested mapping |
| `not_urn` | the flavor emits no URN for this identifier |
| `scheme_mismatch` | the emitted URN is not the requested `scheme` class |

plus a human `error` message, and — when the grammar names one — a
`position` mirror of the engine's deepest failure: `{offset, line,
column}` as integers plus the `expected` labels at that position.
`pubid_validate` without a flavor surfaces the closest attempt (the
grammar that got furthest into the string wins).

## What backs it

The grammar artifacts and the resolver table are the `pubid` crate's
embedded, checksum-verified envelopes and `data/resolver.json` — no
external artifact path at runtime. The same contract is served over
HTTP by the resolution service (see [the resolver HTTP
service](/library/resolver)); the CLI is the `pubid` binary (`pubid
parse`, `pubid urn`, `pubid detect`, `pubid resolve`, `pubid chain`,
`pubid flavors`).

## See Also

- [The resolver HTTP service](/library/resolver) — the same contract as a Worker
- [API Reference — Rust](/library/api-rust) — the crate the server builds from
- [Quick Start — Rust](/library/quick-start-rust)
- [Implementations matrix](/implementations) — which flavors the server carries
