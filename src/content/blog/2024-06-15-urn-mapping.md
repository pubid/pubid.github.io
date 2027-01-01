---
title: URN Mapping — Machine-Readable Identifiers for Every Standard
date: 2024-06-15T12:00:00Z
author: PubID Team
description: "How PubID maps every identifier to two URN forms: the publisher's official URN and the lossless urn:pubid: scheme, with examples across publishers."
---

# URN Mapping — Machine-Readable Identifiers for Every Standard

You can map every PubID to a canonical **URN (Uniform Resource Name)** — a stable, location-independent identifier suitable for machine interchange. This guide shows you both forms and when to use each one.

## What are URNs?

URNs are defined by [RFC 8141](https://www.rfc-editor.org/rfc/rfc8141) and follow the pattern `urn:[namespace]:[specific-string]`. Unlike URLs, URNs don't point to a location — they provide a persistent name for a resource. A namespace is registered — ISO's through RFC 5141, IEC's through its own URI model, and so on — and the specific string is whatever that organization's grammar defines.

## Two URNs for every identifier

PubID gives every identifier two URN forms. The difference between them is the key to the whole design, and choosing between them is the first decision you make when you store or publish an identifier.

The **official URN** — `#to_urn`, the `urn:iso:std:…` form — follows the registered grammar of the organization that owns the namespace. It is the outward-facing form, and it is only as faithful as that grammar allows. The ISO grammar, for instance, carries no year, so `ISO 9001:2015` renders as `urn:iso:std:iso:9001` and the edition information is simply gone.

The **pubid-scheme URN** — `urn:pubid:…` — is PubID's own namespace. It carries every value the typed model has, always round-trips through `Pubid.parse_urn`, and is safe to use as an HTTP path. When the official form is lossy, the pubid scheme is the lossless companion.

## PubID URN Patterns

Each publisher maps their PubID to a URN using a namespace and format specific to their schema.

### ISO

ISO URNs follow the RFC 5141-bis grammar, which lines up an originator, a type, a document number, a part number, a stage, an edition, a language and any supplements:

| PubID | URN |
|-------|-----|
| `ISO 9001:2015` | `urn:iso:std:iso:9001` |
| `ISO 8601-1:2019` | `urn:iso:std:iso:8601:-1` |
| `ISO/IEC 27001:2013` | `urn:iso:std:iso-iec:27001` |
| `ISO/TR 10004:2016` | `urn:iso:std:iso:tr:10004` |
| `ISO 9001:2015 Ed. 2` | `urn:iso:std:iso:9001:ed-2` |
| `ISO 9001:2015(E)` | `urn:iso:std:iso:9001:en` |
| `ISO 9001:2015/Amd 1:2020` | `urn:iso:std:iso:9001:amd:1:2020:v1` |
| `ISO/DIS 9001` | `urn:iso:std:iso:9001:stage-40.00` |

Several details are worth noticing. A default is omitted: an International Standard has no type token (`iso:9001`, not `iso:is:9001`), while a Technical Report keeps its `tr`. The part number is its own colon-separated field, prefixed with a hyphen (`:8601:-1`). The edition is `ed-N`, the language is an always-lowercase code, and the stage is emitted as the harmonized stage code (`stage-40.00` for DIS, `stage-30.00` for CD, `stage-50.00` for FDIS, `stage-10.00` for NP). Supplements chain in order: `ISO/IEC 13818-1:2015/Amd 3:2016/Cor 1:2017` becomes `urn:iso:std:iso-iec:13818:-1:amd:3:2016:v1:cor:1:2017:v1`. Copublishers join with a hyphen (`iso-iec`), and the RFC 5141-bis extensions add typed stage abbreviations, extended copublisher forms and multi-level supplement support on top of the original grammar.

### IEC

IEC URNs follow the IEC URI model, a legacy positional format in which absent slots are emitted as empty fields:

| PubID | URN |
|-------|-----|
| `IEC 60050:2011` | `urn:iec:std:iec:60050:2011:::` |
| `IEC 60050-100:2011` | `urn:iec:std:iec:60050-100:2011:::` |
| `IEC 60050-102:2007/AMD1:2017` | `urn:iec:std:iec:60050-102:2007:::::amd:1:2017` |

Note the structural difference from ISO: IEC's part number is part of the document-number field (`60050-100`), not a separate field, and an all-parts series compacts to a `ser` slot.

### IEEE

| PubID | URN |
|-------|-----|
| `IEEE Std 802.3-2018` | `urn:ieee:ieee:802.3:2018` |
| `IEEE Std 1018-2019` | `urn:ieee:ieee:1018:2019` |

### NIST and OIML

| PubID | URN |
|-------|-----|
| `NIST SP 800-53` | `urn:nist:sp:800-53.supp` |
| `NIST SP 800-53 Rev. 5` | `urn:nist:sp:800-53.r5.supp` |
| `NIST FIPS 199` | `urn:nist:fips:199.supp` |
| `OIML R 49-1:2024` | `urn:oiml:r:49-1:2024` |
| `OIML B 14:2006 (Fra)` | `urn:oiml:b:14:2006:fra` |

These official forms are useful because other systems recognize them: a `urn:iso:std:…` string is what a library catalogue, a DOI resolver or a standards database expects to see. Use them when you interoperate with a system that expects the organization's own namespace; use the pubid-scheme URN when you need to keep every value. The official forms are historical grammars — they carry no year, fold supplements, or use empty slots — and that is exactly why the pubid scheme exists.

## Round-Trip Guarantee

PubIDs are designed for round-trip fidelity in both human-readable and URN formats. Parsing and re-rendering the **human** form is byte-identical; the **pubid-scheme URN** round-trips by value:

```
Input:  "ISO 9001:2015"
  → Parse → Object → Render (PubID)      → "ISO 9001:2015"            ✓
  → Render (pubid-scheme URN)            → "urn:pubid:iso:is:9001:year-2015"  ✓
  → Render (official ISO URN)            → "urn:iso:std:iso:9001"      (lossy by design)
```

The official ISO URN has no year — a documented property of RFC 5141, not a bug. The pubid scheme is the machine form that always carries every value, so `Pubid.parse_urn(id.to_pubid_urn).to_hash == id.to_hash` holds corpus-wide.

## The pubid URN scheme

The `urn:pubid:` form is a typed, structured name. Its grammar is a list of nodes and atoms:

```
pubid-urn = "urn:pubid:" flavor ":" body
body      = node *( ":" node ) [ ":f" 1*( ":" facet ) ]
node      = type-token *( ":" core ) *( ":" atom )
atom      = name "-" atom-value
```

A *positional core* is a value the type always has — usually the document number — written bare in a fixed, schema-declared order: `urn:pubid:iso:is:9001:year-2015`. An *atom* is a value that can be absent, written `<name>-<value>` and found by its prefix rather than its position; an absent atom leaves no segment, so the URN never contains an empty `::`. The vocabulary of atom prefixes is shared, so the same concept has the same atom in every flavor: `year-2015`, `part-1`, `lang-en`, `ed-3`. A *facet* records a spelling rather than an identity, in the trailing `:f:` group; identity comparison ignores facets, but the URN keeps them so the full form round-trips byte for byte. Segment values are escaped `~XX` when they fall outside `[A-Za-z0-9._-]` — `%` is deliberately not used, because servers decode `%2F` before routing.

A supplement is a node after the node it modifies, so all supplements of a document share the slug prefix of that document:

```
ISO/IEC 13818-1:2015/Amd 3:2016
  → urn:pubid:iso:is:13818:co-IEC:part-1:year-2015:amd:3:co-IEC:year-2016
```

Exactly one string exists for each identifier: the parser decodes the URN, rebuilds the identifier, encodes it again, and refuses the input when the two differ — a needless escape, an atom out of its canonical order, a trailing `~`. Failures are loud: `Pubid::Errors::UrnParseError` for a malformed, unknown or non-canonical URN, and `Pubid::Errors::InvalidInputError` for a non-string, an over-long input or a flavor without a schema. `Pubid.parse_urn` routes by namespace — a `urn:pubid:` URN goes to the shared codec, every other namespace to the flavor's own URN parser — while `Pubid.parse_pubid_urn` accepts the pubid scheme and only that.

## The slug

The slug is the pubid-scheme URN without the `urn:pubid:` prefix, with each `:` segment joined by `/`: `iso/is/9001/year-2015`. It is the same identity wearing HTTP-path clothes, and the transform is bijective because no value contains a raw `:` or `/` — so servers and proxies never see empty segments or percent-encoding in a slug.

```ruby
id = Pubid::Iso.parse("ISO 9001:2015")
Pubid.to_slug(id)                          # => "iso/is/9001/year-2015"
Pubid.from_slug("iso/is/9001/year-2015")   # => ISO 9001:2015
```

## Benefits

1. **Machine interchange** — Systems can exchange identifiers in a standardized format
2. **Resolution** — URNs can serve as keys for identifier resolution services
3. **Uniqueness** — URNs provide globally unique, collision-free identifiers
4. **Stability** — URNs are location-independent and persist regardless of where documents are hosted

## Using URNs in the Library

You can render both URN forms and parse either one through the library:

```ruby
require 'pubid'

id = Pubid::Iso.parse("ISO 9001:2015")
id.to_urn         # => "urn:iso:std:iso:9001"  (official — lossy by design)
id.to_pubid_urn   # => "urn:pubid:iso:is:9001:year-2015"

Pubid.parse_urn(id.to_pubid_urn)           # => the identifier
Pubid.parse_urn("urn:iso:std:iso:9001")    # => official URNs route to the flavor's URN parser

id = Pubid::Iec.parse("IEC 60050:2011")
id.to_urn         # => "urn:iec:std:iec:60050:2011:::"
```

## Learn More

- [URN Mapping reference](/concepts/urn) — Full URN patterns and examples
- [The pubid URN Scheme](/library/pubid-urn-scheme) — The segment grammar, the slug form and the error model
- [Try the playground](/) — See URN output in real time
- [API Reference](/library/api) — `to_urn`, `to_pubid_urn` and the other serialization methods
