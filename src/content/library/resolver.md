---
title: "The resolver HTTP service (pubid-resolver)"
description: "The HTTP surface of pubid: identifier → typed parse, URN/MRN, parse_ok verdict and attested publisher URL — the same contract as the CLI, MCP and wasm, deployed to Cloudflare Workers and self-deployable."
---

# The resolver HTTP service (`pubid-resolver`)

The resolution service serves the pubid contract over HTTP: an
identifier in the URL → its typed parse, its URN/MRN form, the
`parse_ok` verdict and its canonical publisher URL. It is deployable to
Cloudflare Workers
([crates/worker-resolver](https://github.com/pubid/pubid-rs/tree/main/crates/worker-resolver))
— the relaton-api-js pattern, self-deployable by any org; a live
instance runs at
[pubid-resolver.crimson-ribose.workers.dev](https://pubid-resolver.crimson-ribose.workers.dev).

Every request runs through the same checksum-verified PARG artifacts and
the same flavor layer as the CLI, the MCP server, the wasm bundle and
the conformance runner — no grammar logic lives in the worker. The
endpoint shapes are the `pubid` CLI's `--json` output and the
`pubid-mcp` tool payloads verbatim (**one contract, four surfaces: CLI /
MCP / wasm / HTTP**).

## Endpoints

| endpoint | returns |
|---|---|
| `GET /{identifier}` | the full document: parse + URN/MRN + `parse_ok` + the resolver mapping under `resolve` |
| `GET /parse/{identifier}` | the `parse --json` shape (no resolver data) |
| `GET /urn/{identifier}` | the `urn --json` shape; `?scheme=urn\|mrn` demands the namespace class |
| `GET /detect/{identifier}` | the accepting flavors (an empty array is an answer) |
| `GET /validate/{identifier}` | the `parse_ok` verdict (always 200) |
| `GET /resolve/{identifier}` | the `resolve --json` shape |
| `GET /chain/{identifier}` | the live-edition chain over the document graph: the edges the identifier states (`relations`), the attested recall (`incoming`), the ordered walk and the edition it names `current` |
| `GET /flavors` | the ported flavor inventory |
| `GET /openapi.json` | the OpenAPI 3.1 document for this service |
| `GET /health` and `GET /` | service metadata: version, the commit it was built from (`build_sha`), flavors, the vendored-artifact receipts |

The identifier rides the path — raw slashes included
(`/doi:10.1000/182` ≡ `/doi:10.1000%2F182`), percent-encoded or not.
The first path segment is reserved when it names an endpoint. The query
parameter `?flavor=<name>` pins the flavor (skipping detection);
ambiguous inputs (the IHO/WMO shared S-numbers, say) are a structured
400 naming the candidates.

## Examples

The full document:

```
GET /doi:10.1000/182
{
  "input": "doi:10.1000/182", "flavor": "doi", "type": "pubid:doi:resource",
  "hash": {"_type": "pubid:doi:resource", "prefix": "10.1000", "suffix": "182"},
  "human": "doi:10.1000/182", "urn": "urn:doi", "urn_scheme": "urn",
  "parse_ok": true,
  "resolve": {"url": "https://doi.org/10.1000/182",
              "alternates": ["https://dx.doi.org/10.1000/182"],
              "doi": null, "doi_url": null, "source": "…"},
  "resolve_error": null
}
```

The focused endpoints answer the CLI shapes alone:

```
GET /parse/RFC%209110
{"input":"RFC 9110","flavor":"ietf","type":"pubid:ietf:rfc",
 "hash":{"_type":"pubid:ietf:rfc","number":"9110"},"human":"RFC 9110",
 "urn":"urn:ietf:rfc:9110","urn_scheme":"urn"}

GET /urn/XEP%200004
{"input":"XEP 0004","flavor":"xsf","type":"pubid:xsf:xep",
 "urn":"urn:xsf:xep:0004","urn_scheme":"urn"}

GET /urn/IHO%20C-13%201.0.0
{"input":"IHO C-13 1.0.0","flavor":"iho","type":"pubid:iho:capacity_building",
 "urn":"urn:mrn:iho:pub:cb:c13:1.0.0","urn_scheme":"mrn"}

GET /resolve/RFC%209110
{"input":"RFC 9110","flavor":"ietf","type":"pubid:ietf:rfc",
 "url":"https://www.rfc-editor.org/rfc/rfc9110.html",
 "alternates":["https://www.rfc-editor.org/info/rfc9110",
               "https://datatracker.ietf.org/doc/rfc9110/"],
 "doi":"10.17487/RFC9110","doi_url":"https://doi.org/10.17487/RFC9110",
 "source":"RFC Editor …"}
```

`GET /detect/RFC%209110` answers the accepting flavor names — e.g.
`["gb","ietf"]`: the IETF grammar owns the `RFC` designator, and the GB
grammar also accepts the string; `?flavor=ietf` (or the leading-token
rule) picks the owner.

## Status codes

**200** — the endpoint answered. **400** — the identifier or the
request cannot be served: an unparseable input with a stable
`error_class` (`invalid`, `parse`) and — when the grammar names one —
the integer `position` `{offset, line, column}` plus the `expected`
labels, `unknown_flavor`, `ambiguous`, `scheme_mismatch`, or malformed
percent-encoding. **404** — the representation does not exist:
`unmapped` (parsed, but the resolver table carries no attested mapping
— the table never invents a link), `not_urn`. **405** — not GET/HEAD.
Every body is `application/json`; a bad identifier never 500s.

```
GET /resolve/OGC%2012-001        →  404  {"flavor":"ogc", "error_class":"unmapped", …}
GET /validate/NOT%20AN%20IDENTIFIER → 200  {"parse_ok":false, "error_class":"parse",
                                             "position":{"offset":4,"line":1,"column":5, …}}
```

## The OpenAPI document

The service publishes its own OpenAPI 3.1 description — every path, the
parameter forms and the response schemas:

- [openapi.json](https://pubid-resolver.crimson-ribose.workers.dev/openapi.json)
- [health](https://pubid-resolver.crimson-ribose.workers.dev/health) — the running build's metadata

## Self-deploying

```
cd crates/worker-resolver
rustup target add wasm32-unknown-unknown
cargo install worker-build@0.9
npx wrangler deploy            # npx wrangler dev serves it locally
```

The crate README carries the full contract, the status-code table and
the local receipt round. Every identifier-level rejection also emits a
`pubid-grammar-miss/v1` telemetry event through `console.log` — the
Workers Logpush JSONL is the consumer side of pubid-grammar's
grammar-round loop.

## See Also

- [The MCP server](/library/mcp) — the same contract as MCP tools
- [API Reference — Rust](/library/api-rust) and [Quick Start — Rust](/library/quick-start-rust)
- [The pubid URN Scheme](/library/pubid-urn-scheme)
- [Benchmark leaderboard](/benchmark/leaderboard)
