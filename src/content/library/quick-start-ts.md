---
title: "Quick Start — TypeScript (pubid-ts)"
description: "Get started with the PubID TypeScript package: install @pubid/pubid and parse, render and URN identifiers. The TypeScript port mirrors the Ruby reference."
---

# Quick Start — TypeScript

Get started with the PubID TypeScript package (`@pubid/pubid`) in
minutes. The TypeScript port mirrors the Ruby reference
([pubid-ts](https://github.com/pubid/pubid-ts)): same flavor registry,
same canonical hash, same human form, same URNs — the same
`pubid-testsuite` corpus gates both.

## Installation

```bash
npm install @pubid/pubid
```

The package carries both halves it needs: the grammar artifacts (the
checksummed PARG envelopes, bundled) and the corpus artifact (a
gzipped index of the testsuite, bundled), so there is no testsuite
checkout to vendor.

## Parsing with the parse surface

The root exports one entry point per parse concern (`parse`, `render`,
`parseOk`, `laneKeys`, `ParseError`):

```ts
import { parse, parseOk, render, ParseError } from "@pubid/pubid";

const r = parse("ISO 19115-1:2014", "iso");
r.flavor;      // "iso"
r.canonical;   // "ISO 19115-1:2014"
r.urn;         // "urn:iso:std:iso:19115:-1"
r.year;        // "2014"
r.part;        // "1"
r.components;  // { _type: "pubid:iso:international-standard", number: "19115", part: "1", year: "2014" }
r.keys;        // { dated: "ISO19115-1:2014", undated: "ISO19115-1", all_parts: "ISO19115" }

render("ISO 9001", "iso");  // "ISO 9001" — the canonical render
parseOk("ISO 9001", "iso"); // true  — the verdict helper; never throws
parseOk("garbage", "iso");  // false
```

The flavor is named: the flavor's own parser decides acceptance. A
rejected input raises `ParseError` (the failure class carries `input`,
`flavor` and the wrapped engine `cause`):

```ts
try {
  parse("garbage", "iso");
} catch (e) {
  if (e instanceof ParseError) console.log(e.message);
}
```

## The per-flavor mode (grammar or corpus)

Every flavor is also reachable through the `FlavorImplementation`
contract — `parse` → `toHuman` / `toUrn` / `toHash` / `fromHash`, the
same five calls the Ruby reference exposes:

```ts
import { grammarImplementation } from "@pubid/pubid";

const iso = grammarImplementation("iso")!;
const id = iso.parse("ISO 19115-1:2014");
id.toHuman();  // "ISO 19115-1:2014"
id.toUrn();    // "urn:iso:std:iso:19115:-1"
id.toHash();   // { _type: "pubid:iso:international-standard", number: "19115", part: "1", year: "2014" }

id.fromHash(id.toHash()); // idempotent deserialization
iso.parse(id.toUrn()!);   // URNs ingest back where the flavor has a URN parser
```

`grammarImplementation(flavor)` is the open-universe parser over the
flavor's baked artifact — any published identifier, not only corpus
rows. The closed-universe corpus mode is the conformance surface:

```ts
import { loadBundledCorpus, corpusModeImplementation } from "@pubid/pubid";

const corpus = loadBundledCorpus();
const oiml = corpusModeImplementation(corpus.flavors.get("oiml")!.cases);
const spot = oiml.parse("OIML R 117-1:2019");
spot.toHuman();
```

## URNs

```ts
const r = parse("RFC 9110", "ietf");
r.urn;          // "urn:ietf:rfc:9110"
```

The pubid-scheme URN codec and the slug form are exported as the
`PubidUrn` namespace (`PubidUrn.parse`, `PubidUrn.toSlug`,
`PubidUrn.fromSlug`); see [the pubid URN scheme](/library/pubid-urn-scheme).

## Error handling

Every rejection is a `ParseError`; a `parseOk` call returns the boolean
verdict instead of throwing. The grammar-porting status per flavor is
on the [implementations matrix](/implementations) and the accuracy
numbers on the [benchmark leaderboard](/benchmark/leaderboard).

## Next Steps

- [API Reference — TypeScript (pubid-ts)](/library/api-reference-ts)
- [Implementations matrix](/implementations) — which engine carries which flavor
- [The pubid URN Scheme](/library/pubid-urn-scheme)
- [Quick Start — Ruby](/library/quick-start) and [Quick Start — Rust](/library/quick-start-rust)
