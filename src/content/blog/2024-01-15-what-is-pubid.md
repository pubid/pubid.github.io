---
title: What is PubID? A Universal Language for Standards Identifiers
date: 2024-01-15T12:00:00Z
author: PubID Team
description: "NIST, ISO, IEEE and other publishers each print standards identifiers differently; this article explains how PubID turns them into one typed, comparable model."
---

# What is PubID? A Universal Language for Standards Identifiers

Every standards document has an identifier — but every publisher uses a different format. ISO writes `ISO 9001:2015`. IEEE writes `IEEE Std 802.3-2018`. NIST writes `NIST SP 800-53 Rev. 5`. These identifiers carry rich semantic meaning, but that meaning is locked in format-specific syntax that only humans can interpret.

**PubID** changes that.

## The Problem

Consider what happens when you need to:

- **Search** across standards from multiple publishers
- **Link** an IEEE standard to the ISO standard it references
- **Track** amendments and corrigenda across different publishers
- **Exchange** identifier data between different systems

Each publisher has their own conventions, their own syntax, and their own edge cases. There's no universal parser, no universal format, and no universal way to relate identifiers from different publishers.

## The Solution: A Metaschema

PubID defines a **metaschema** — a formal schema that describes the common elements of any publication identifier:

- **Publisher** — Who issued the document
- **Document Type** — What kind of document it is (Standard, Report, Guide, etc.)
- **Number** — The unique identifier number
- **Year** — When it was published
- **Part** — For multi-part standards
- **Stage** — Where it is in the development lifecycle
- **Supplement** — Amendments, corrigenda, and addenda

Each publisher then defines their own schema using this metaschema, specifying which elements they use, their allowed values, and how they combine syntactically.

## Round-Trip Fidelity

A core design principle of PubID is **round-trip fidelity**: parse an identifier string, decompose it into structured components, and re-render it back to get **identical output**. No information is lost in the transformation.

```ruby
id = Pubid::Iso.parse("ISO 9001:2015")
id.to_s  # => "ISO 9001:2015"  (identical to input)
id.to_urn  # => "urn:iso:std:iso:9001"
```

## Reading an identifier, part by part

The best way to see the model is to take one identifier apart. `ISO 9001:2015` is not an opaque string: it is a publisher (`ISO`), a document type (the default, an International Standard), a number (`9001`) and a year (`2015`). Change the year and you have a different edition of the same document. Add a part and you have `ISO/IEC 17031-1:2020` — a joint ISO/IEC document, part 1. Add a supplement and you have `ISO 9001:2015/Amd 1:2024`, an amendment that modifies the base standard rather than replacing it.

The same anatomy applies outside ISO. `IEC 61131-3:2013/AMD1:2019` carries a publisher, a multi-part number, a year and an amendment with its own year. `IEEE Std 802.3-2018` carries a publisher, a number that includes a decimal subpart, and a year written with a hyphen instead of a colon. `NIST SP 800-53 Rev. 5` carries a series type (`SP`), a hyphenated number, and a revision number rather than a year. A parser that only knew ISO syntax would see noise; PubID parses each of them into the same typed model and renders each back to the spelling its publisher uses.

The elements that recur across publishers are the metaschema's core: **publisher**, **type**, **number**, **year** and **part**. Everything beyond that is publisher-specific and lives in that publisher's extension of the metaschema: `edition` (ISO, IEC, JIS), `stage` and `typed_stage` (ISO, IEC), `language`, `copublisher`, `supplement`, `draft_version` (IEEE), `vap_suffix` (IEC), `sector` (ITU), `version` (ETSI), `revision` (NIST). A publisher's schema says which of these it uses, which values are allowed (the document types, stage codes and language codes), how the elements combine into a string, and how the identifier maps to a URN.

## The elements in more detail

A handful of the elements deserve a closer look, because they are where the useful semantics live.

**Publisher.** Every identifier names the organization that issued the document — `ISO`, `IEC`, `IEEE`, `ITU`, `NIST` (or `NBS`, for pre-1988 NIST documents), `BSI`, `CEN`, `ETSI`, `JIS`, `OIML` and many more. Joint publications carry both codes: `ISO/IEC`, `ISO/ASTM`, `IEC/IEEE`.

**Document type.** The same publisher numbers different kinds of deliverable. ISO publishes International Standards, Technical Reports (`ISO/TR 10450:2019`), Technical Specifications (`ISO/TS 22003:2013`), Guides (`ISO Guide 73:2009`) and Publicly Available Specifications (`ISO/PAS 45001:2017`). NIST publishes Special Publications (`NIST SP 800-53 Rev. 5`) and Federal Information Processing Standards; API and SAE publish Recommended Practices.

**Stage.** ISO and IEC encode the development lifecycle in the identifier: `NP` (New Proposal, 10.00), `WD` (Working Draft, 20.00), `CD` (Committee Draft, 30.00), `DIS`/`CDV` (Draft International Standard, 40.00), `FDIS` (Final Draft International Standard, 50.00) and `PRF` (Proof, 60.00) lead to the published 60.60 state. Typed stages fold the document type and the stage into one token — `DTR`, `DTS`, `FDTR`, `FDTS`, `AWI`. A draft is a first-class identifier, not an afterthought: `ISO/DIS 9001` is a different identity from `ISO 9001:2015`, and the model can say so.

**Year.** Publishers disagree on how the year is written: ISO/IEC and BSI use `:YYYY`, IEEE uses `-YYYY`, CSA accepts `:YY` or `:YYYY`, and NIST often carries the revision (`Rev. 5`) instead of a year. Because PubID records the decomposed value, those spelling differences do not leak into comparisons.

**Part and language.** Multi-part standards are usually separated with a hyphen (`ISO 17031-1`, `NIST SP 800-53`, `JIS B 0205-2`), while IEEE uses a dot (`IEEE 802.3`). Some publishers carry a language code — `en`, `fr`, `ru`, or OIML's `E`.

## One identity, many representations

Because a PubID is a typed object and not a string, one parse can be rendered in several forms without re-parsing. The canonical human form (`ISO 9001:2015`), a URN (`urn:pubid:iso:is:9001:year-2015`), a JSON object (`{"publisher":"ISO","number":"9001","year":2015}`) and the serialized hash all come from the same identity. NIST pushed this furthest: a single NIST record renders in four distinct styles — the full name (`National Institute of Standards and Technology Special Publication 800-53A`), the abbreviated form (`Natl. Inst. Stand. Technol. Spec. Publ. 800-53A`), the short form (`NIST SP 800-53A`) and the machine-readable form (`NIST.SP.800-53A`, used as the DOI suffix).

The interchange is **lossless**: the data model is the single source of truth, and the styles are just different serializations. That matters for data exchange — a systems integrator does not have to decide whether it stores "the string" or "the fields", because the fields reconstruct the string exactly.

## Machine-readable serialization

Every identifier exports to a hash and a JSON document, and imports back. The serialized form names the flavor and the type in a `_type` key — `pubid:iso:international-standard`, `pubid:iso:amendment` — so the reader does not have to guess which class to build.

```ruby
require 'pubid/iso'

id = Pubid::Iso.parse("ISO 9001:2015/Amd 1:2020")
id.to_hash
# => {"_type" => "pubid:iso:amendment", "number" => "1", "year" => "2020",
#     "base" => {"_type" => "pubid:iso:international-standard",
#                "number" => "9001", "year" => "2015"}}

restored = Pubid.from_hash(id.to_hash)
restored.to_s # => "ISO 9001:2015/Amd 1:2020"
```

`Pubid.from_hash` is the hash counterpart of `Pubid.parse`. A hash without a `_type`, or with a `_type` no flavor defines, raises `Pubid::Errors::InvalidInputError` rather than producing a half-built object. For a row of a relaton-data `index-v2.yaml` file, you hand `Pubid.from_hash` the identifier hash in the row's `:id` key.

## Identifiers relate: the algebra

Standards documents do not exist in isolation, and PubID gives the relationships formal structure. An **amendment** modifies a base standard by adding, changing or deleting specified elements (`ISO 9001:2015/Amd 1:2024`, `IEC 61131-3:2013/AMD1:2019`, `EN 196-3:2005+A1:2008`). A **corrigendum** corrects technical or editorial errors without adding new content (`ISO 9001:2015/Cor 1:2016`). An **addendum** is the legacy supplement form. A **part** relates the members of a multi-part standard. An **adoption** records one publisher taking on another's standard — `BS ISO 9001:2015` is the British adoption of the ISO original, `EN ISO 13485:2016` the European one. A **consolidated version** incorporates all amendments into the base (`IEC 60950-1:2005+AMD1:2009+AMD2:2013 CSV`), and a **draft** is the pre-publication identity (`ISO/DIS 45001`).

The distinctions are subtle but they are the difference between a working catalogue and a pile of strings. `ISO 9001:2008` and `ISO 9001:2015` are editions of one document, and the earlier is withdrawn when the later arrives. An amendment behaves differently: it does not replace the base, it alters it, and the two stay current together. A consolidated composite — `BS 7273-4:2015+A1:2021` — names a state of the document, and the state is an edition of the consolidated document: `+A1:2021` is the prior edition of `+A2:2023`. Treating a composite as "the same identifier with a different year" would lose that.

In the Ruby library the relations are first-class predicates, not string matching. `supplement_of?`, `has_supplement?`, `edition_of?`, `dated_version_of?`, `sibling_of?`, `draft_of?`, `includes?` and the umbrella `related_to?` each answer one question, and return false — never raise — when the question does not apply. One rule is worth remembering: the supplement's year is part of its identity. An amendment is published once under its ordinal, so `+A1:2022` cannot exist as a later edition of `+A1:2021` — it can only be the same document or a mistake.

## One identifier, one URN

Every PubID maps to a canonical **URN** (Uniform Resource Name), the persistent, location-independent name defined by [RFC 8141](https://www.rfc-editor.org/rfc/rfc8141) and shaped `urn:[namespace]:[specific-string]`. Each publisher maps its identifier to a URN following its own syntax: ISO's RFC 5141-bis grammar gives `urn:iso:std:iso:9001`, IEC's URN model gives `urn:iec:std:iec:61131-3:2013:::`, and IEEE, NIST and OIML have their own patterns.

Those official forms are only as faithful as the registered grammar allows, and the ISO grammar carries no year: `ISO 9001:2015` renders as `urn:iso:std:iso:9001`. So PubID adds a companion it controls: the **pubid scheme**, `urn:pubid:iso:is:9001:year-2015`, which carries every value the model has and always round-trips through `Pubid.parse_urn`. The same identity has a slug form, `iso/is/9001/year-2015` — the URN with `:` joined by `/` — that is safe to put in an HTTP path and bijective by construction. `Pubid.parse_urn` routes by namespace: a `urn:pubid:` URN goes to the shared codec, every other namespace to the flavor's own URN parser. `Pubid.parse_pubid_urn` accepts the pubid scheme only, for a consumer that must not mistake a lossy official form for the round-trippable one.

## Why this matters for users

The abstract model earns its keep in concrete workflows. If you search a catalogue, a PubID parse tells you that `ISO 9001:2015` and `ISO 9001:2008` are editions of the same document, so a query can collapse them or order them. If you link documents, the algebra tells you that `ISO 9001:2015/Amd 1:2024` supplements `ISO 9001:2015` and that `BS ISO 9001:2015` adopts it, without a hand-maintained cross-reference table. If you track amendments, the supplement year is identity, not a date to slot. And if you exchange data with another system, the hash form's `_type` key is a contract both sides can validate.

The library leans on this directly: `id.exclude(:supplements).to_s` strips an identifier back to its base (`"ISO 9001:2015"`), `id.root` walks a supplement chain to the base document (the root of `ISO 9001:2015/Amd 1:2020/Cor 1:2021` is `ISO 9001:2015`), and the `===` operator is a subset match — `Pubid::Iso.parse("ISO 9001") === Pubid::Iso.parse("ISO 9001:2015")` is true, while `ISO/DIS 9001` does not match (the draft states a stage the reference did not ask for), which is exactly the behaviour a catalogue query for "every edition of ISO 9001" needs. `new_edition_of?` answers the ordering question the other way round: `ISO 9001:2019` is a new edition of `ISO 9001:2015`, and comparing two different documents raises an error rather than guessing. Each flavor also exposes `prefixes`, the leading tokens a printed identifier can start with — the routing key a consumer such as Relaton uses to dispatch a reference string to the right backend without parsing it.

## How the library is built

The Ruby gem is the reference implementation, and its parser is a three-layer pipeline rather than one large regular expression. A **pre-parser normalization** layer applies `update_codes.yaml` mappings from the flavor's data directory to clean legacy spellings, typos and historical variations before parsing. A **parser** layer, written as a Parslet grammar, turns the cleaned string into a parse tree. A **builder** layer transforms that tree into an attribute hash, handling the special cases; and an **identifier** layer of Lutaml::Model classes owns the rendering, the serialization and the relational predicates. Each flavor sits on that shared machinery, so a new publisher gets a schema, not a new library.

PubID V2 also made flavors partly data. The **PubID Format Schema** (PFS) lets a publisher declare its identifier scheme in one YAML file; the compiler generates the grammar, bakes a checksummed artifact and emits the Ruby flavor module. Five compiled twins — `bsi_pfs`, `cen_pfs`, `doi_pfs`, `etsi_pfs`, `calconnect_pfs` — sit beside their coded siblings and reproduce them on their corpus rows. The wider fleet now runs on the same idea: the grammar artifacts published by pubid-grammar are baked, checksummed and verified at load, so the Ruby, TypeScript and Rust engines share one grammar substrate instead of drifting implementations.

## The flavors today, and the corpus that checks them

The Ruby gem registers 55 flavors, from ISO, IEC, IEEE and NIST through BSI, CEN and ETSI to ITU, ASTM, ASHRAE and many more; the TypeScript package carries 52 and the Rust crate 30. The shared truth behind all three is the pubid-testsuite corpus — 57 flavors and 130,626 cases at its latest freeze, each case an attested identifier with its canonical hash, its human form, its URN and its alias spellings, plus the negative fixtures. When the reference and an engine disagree, the corpus decides which row is wrong.

The corpus is deliberately more than a bag of strings. Every case is validated against a schema, so a missing field or a wrong type fails before a human reads the diff. A provenance manifest pins the reference commit, the grammar commit and every payload's checksum. A ledger records the known-pending cases, each with a reason and a reference, and an alarm fires when one of them starts passing. Changes travel in one direction — the reference changes, its corpus is regenerated with provenance, the mirror pins the new revision and re-derives its ledger from a fresh run — because a mirror that quietly kept an old corpus looks green while testing something else.

## Beyond the library

The same identity model does not stop at the Ruby API. The site's playground parses identifiers in the browser with no server, through a wasm bundle compiled from the Rust crate. A `pubid` CLI exposes parse, urn, detect, resolve, chain and flavors commands, with a `--json` shape every other surface speaks and exit codes that mirror the engine's verdict classes. A Model Context Protocol server, `pubid-mcp`, offers seven read-only tools to any MCP client, and a resolver HTTP service serves the same contract over the network — parse, urn, detect, validate, resolve, chain, flavors, an OpenAPI description and health — deployable to Cloudflare Workers. One contract, several doors.

## Get involved

PubID is open source. You can:

- [Browse all supported publishers](/publishers/)
- [Learn how the metaschema works](/concepts/metaschema)
- [Try the interactive playground](/)
- [Contribute on GitHub](https://github.com/pubid/pubid)
