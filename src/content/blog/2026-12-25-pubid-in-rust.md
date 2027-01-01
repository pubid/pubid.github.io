---
title: "pubid in Rust: the crate, the CLI, the MCP server and the resolver"
date: 2026-12-25T12:00:00Z
author: PubID Team
description: "The Rust engine ships as one crate — the library, the pubid CLI, the pubid-mcp server and the wasm playground build — and the resolver HTTP service runs the same contract at the edge. 30 flavors ported over the shared baked grammars."
tags: [rust, mcp, resolver]
---

# pubid in Rust: the crate, the CLI, the MCP server and the resolver

The Rust engine of PubID is [pubid-rs](https://github.com/pubid/pubid-rs):
one published crate — `pubid` — that is the library, the `pubid` CLI,
the `pubid-mcp` server and the wasm build the site's playground runs.
This post walks the four surfaces and what they share, with commands
you can run in your own project and a sample you can paste into an MCP
client.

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

The [implementations matrix](/implementations) pins the Rust registry
at 30 flavors (crate 0.1.0): from `doi` and `ietf` and `w3c` through
`etsi` (24,718 corpus rows), `jis`, `iho`, `iala` and `iec` up to the
newest, `nema`, and the matrix's column shows the ported flavors
flavor by flavor. The crate moves faster than the pin: by the 0.1.2
benchmark round it attempts 54 of the dataset's 57 flavors (139,593 of
143,354 rows). `implemented_flavors()` returns the ported names — the
same list `pubid flavors` prints.

## The CLI

You can install the CLI and run the same contract directly:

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

Without `--flavor`, detection picks the flavor: the grammars decide
acceptance, and the leading-token rule orders the hits — a flavor
whose grammar anchors on the input's designator (`RFC` → ietf,
`XEP` → xsf, `ISBN` → isbn) outranks incidental generic parses, while
`detect` still lists every accepting flavor honestly. An input several
flavors genuinely own (the IHO/WMO shared S-numbers, say) needs
`--flavor`. A parse resolves the input to its canonical identity: the
typed hash and the URN are those of the canonical render re-parsed
through the same flavor, so every spelling of one document yields one
typed record and one URN. The grammar artifacts are bundled — the
binary embeds the same checksummed envelopes the library and the wasm
target load, verifies each one's sha256 at first use, and consults no
external artifact path at runtime.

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
structured 404 `unmapped` — the table never invents a link. The table
is data-driven and versioned (`crates/pubid-core/data/resolver.json`):
24 attested publisher-URL entries over 14 flavors today, from `doi`
and `ietf` through `jis`, `etsi`, `iala` and `isbn`. Every entry
cites its source, and the test suite re-parses each entry's example
and re-asserts the attested URL, so an entry whose pattern has drifted
fails the build. An entry may also carry a `when` clause — hash slot
values the identifier must hold for the entry to match. The full
contract is on [the resolver page](/library/resolver).

## The MCP server

`pubid-mcp` puts the same tools in reach of any Model Context Protocol
client, over the official Rust MCP SDK (`rmcp`), stdio transport
first. If your client speaks stdio MCP, add this entry:

```json
{ "mcpServers": { "pubid": { "command": "pubid-mcp" } } }
```

Seven read-only tools: `pubid_parse`, `pubid_urn`, `pubid_detect`,
`pubid_resolve`, `pubid_chain`, `pubid_flavors`, `pubid_validate`.
Every one returns the CLI `--json` shape as `structuredContent`; a
rejected input is a tool-level error carrying a stable `error_class`
(`parse`, `invalid`, `unknown_flavor`, `ambiguous`, `artifact`,
`unmapped`, `not_urn`, `scheme_mismatch`) and, where the grammar names
one, the `position` `{offset, line, column}`. Without a `flavor`
argument, detection picks the flavor, and an input several ported
flavors genuinely accept is an `ambiguous` error naming the
candidates. `pubid_chain` answers an empty chain for an input with no
attested edges — an answer, not a failure. The full tool reference is
on [the MCP server page](/library/mcp).

## The wasm build

The playground on this site parses in the browser, with no server: the
wasm bundle is compiled from the same crate (crates/pubid-wasm) and
carries the same checksum-verified artifacts. You can load the same
bundle in your own browser application; `pubid_parse`,
`pubid_try_parse`, `pubid_detect`, `pubid_flavors`, `pubid_examples`,
`pubid_artifacts` — the JS surface mirrors the Rust API. The artifacts
are bundled, not fetched, so the playground stays a fully
client-side, zero-round-trip parse; `pubid_try_parse` returns a
`{ok, result?, error?, code?}` verdict and never throws, and the
corpus fixtures stay out of the bundle. The parse report carries the
typed tree — the canonical `_type`-tagged attribute hash — the
canonical human form and the URN with its namespace class (`urn` for
the RFC 8141 forms, `mrn` for the `urn:mrn:` guidance forms of IHO,
IALA and WMO), all three of the resolved identity rather than of the
raw input.

## What is next

The gap is parity, and it is closing: the implementations matrix pins
the Rust registry at 30 flavors (0.1.0), and the 0.1.2 benchmark round
attempts 54 of the 57 dataset flavors — 139,593 of 143,354 rows at
93.75% canonical exact match and 97.09% component F1 (see [the
benchmark post](/blog/2026-12-21-identifier-parsing-benchmark)). The
unattempted flavors are `ashrae`, `adobe` and `oiml`, and `api` and
`iec` sit near 68% — the porting waves continue.

## Read on

- [Quick Start — Rust](/library/quick-start-rust) and [API Reference — Rust](/library/api-rust)
- [The MCP server](/library/mcp) and [the resolver HTTP service](/library/resolver)
- [The implementations matrix](/implementations)
- [The state of PubID at the end of 2026](/blog/2026-12-20-state-of-pubid-2026)
