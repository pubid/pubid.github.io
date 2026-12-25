---
title: "pubid in Rust: the crate, the CLI, the MCP server and the resolver"
date: 2026-12-25
author: PubID Team
description: "The Rust engine ships as one crate — the library, the pubid CLI, the pubid-mcp server and the wasm playground build — and the resolver HTTP service runs the same contract at the edge. 30 flavors ported over the shared baked grammars."
tags: [rust, mcp, resolver]
---

# pubid in Rust: the crate, the CLI, the MCP server and the resolver

The Rust engine of PubID is [pubid-rs](https://github.com/pubid/pubid-rs):
one published crate — `pubid` — that is the library, the `pubid` CLI,
the `pubid-mcp` server and the wasm build the site's playground runs.
This post walks the four surfaces and what they share.

## One crate, one contract

The crate's parsers are **baked PARG artifacts**: the checksummed
grammar envelopes compiled by
[pubid-grammar](https://github.com/pubid/pubid-grammar), embedded in
the binary and verified at load. No grammar code lives in the crate;
no artifact path or network call is consulted at runtime.

```bash
cargo add pubid                # the library
cargo install pubid            # the pubid CLI (the default `cli` feature)
cargo install pubid --features mcp   # adds the pubid-mcp server
```

30 of the fleet's flavors are ported today — from `doi` and `ietf` and
`w3c` through `etsi` (24,718 corpus rows), `jis`, `iho`, `iala`, `iec`,
up to the newest, `nema`. The [implementations
matrix](/implementations) shows the ported column per flavor.

## The CLI

```
pubid parse "RFC 9110"            # the typed report (hash, human, urn)
pubid parse "10.1000/182" --flavor doi --json
pubid urn "IHO B-12 2.0.3"        # the URN / MRN form
pubid detect "S-411 1.2.1"        # the ported flavors that accept it
pubid resolve "RFC 9110"          # the canonical publisher URL
pubid chain "ISO 9001:2015"       # the live-edition chain over the document graph
pubid flavors                     # the ported flavor list
pubid smoke                       # vendored artifacts + slices, green?
```

The exit codes mirror the engine's verdict classes: `0` parse_ok,
`1` invalid, `2` unknown_flavor (or an ambiguous input — pass
`--flavor`), `3` artifact (an envelope failed to load or verify), `4`
unmapped (parsed, but the resolver table carries no attested mapping).
The CLI's `--json` shapes are the contract every other surface speaks.

## The resolver HTTP service

The same contract over HTTP: the resolution service
([crates/worker-resolver](https://github.com/pubid/pubid-rs/tree/main/crates/worker-resolver)),
deployable to Cloudflare Workers and self-deployable by any org. A
live instance runs at
[pubid-resolver.crimson-ribose.workers.dev](https://pubid-resolver.crimson-ribose.workers.dev)
— its `/health` reports the build commit (`build_sha`) and the
vendored-artifact receipts, and `/openapi.json` publishes the OpenAPI
3.1 description.

```console
$ curl https://pubid-resolver.crimson-ribose.workers.dev/doi:10.1000/182
{"input":"doi:10.1000/182","flavor":"doi","type":"pubid:doi:resource",
 "hash":{"_type":"pubid:doi:resource","prefix":"10.1000","suffix":"182"},
 "human":"doi:10.1000/182","urn":"urn:doi","urn_scheme":"urn",
 "parse_ok":true,
 "resolve":{"url":"https://doi.org/10.1000/182",
            "alternates":["https://dx.doi.org/10.1000/182"],
            "doi":null,"doi_url":null,"source":"…"}}
```

The endpoints are `GET /{identifier}` (the full document), `/parse/`,
`/urn/` (with `?scheme=urn|mrn`), `/detect/`, `/validate/`,
`/resolve/`, `/chain/`, `/flavors`, `/openapi.json` and `/health`.
Unparseable identifiers are structured 400s carrying the integer
failure `position`; a flavor whose URL cannot be attested answers a
structured 404 `unmapped` — the table never invents a link. 13
publisher-URL entries are attested today. The full contract is on [the
resolver page](/library/resolver).

## The MCP server

`pubid-mcp` puts the same tools in reach of any Model Context Protocol
client, over the official Rust MCP SDK (`rmcp`), stdio transport
first:

```json
{ "mcpServers": { "pubid": { "command": "pubid-mcp" } } }
```

Seven read-only tools: `pubid_parse`, `pubid_urn`, `pubid_detect`,
`pubid_resolve`, `pubid_chain`, `pubid_flavors`, `pubid_validate`.
Every one returns the CLI `--json` shape as `structuredContent`; a
rejected input is a tool-level error carrying a stable `error_class`
(`parse`, `invalid`, `unknown_flavor`, `ambiguous`, `artifact`,
`unmapped`, `not_urn`, `scheme_mismatch`) and, where the grammar names
one, the `position` `{offset, line, column}`. The full tool reference
is on [the MCP server page](/library/mcp).

## The wasm build

The playground on this site parses in the browser, with no server: the
wasm bundle is compiled from the same crate (crates/pubid-wasm) and
carries the same checksum-verified artifacts. `pubid_parse`,
`pubid_try_parse`, `pubid_detect`, `pubid_flavors`, `pubid_examples`,
`pubid_artifacts` — the JS surface mirrors the Rust API.

## What is next

The gap is parity: 30 of the fleet's flavors are ported and the
benchmark has Rust attempting 56,509 of 140,418 dataset rows (see [the
benchmark post](/blog/2026-12-21-identifier-parsing-benchmark)). The
grammar artifacts for the rest exist — the porting waves continue.

## Read on

- [Quick Start — Rust](/library/quick-start-rust) and [API Reference — Rust](/library/api-rust)
- [The MCP server](/library/mcp) and [the resolver HTTP service](/library/resolver)
- [The implementations matrix](/implementations)
- [The state of PubID at the end of 2026](/blog/2026-12-20-state-of-pubid-2026)
