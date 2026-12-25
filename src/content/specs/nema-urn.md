---
title: "NEMA URN scheme (urn:nema)"
description: "The PubID-invented URN form the NEMA flavor emits on to_urn — the National Electrical Manufacturers Association has no URN namespace in the IANA registry, so the fleet mints a core-plus-modifiers scheme (series, reaffirmation, co-publishers, the Standard word); a perfect round-trip sheet over the 7-row testsuite corpus."
---

# NEMA URN scheme (urn:nema)

NEMA (the National Electrical Manufacturers Association) has no URN
namespace in the IANA registry and publishes no URN rule for its
standards. The `urn:nema:` form documented here is therefore the PubID
fleet's own: the emission of the `nema` flavor's `to_urn` and the
inverse of its `UrnParser`, carrying no external registration. It is a
core-plus-modifiers scheme: the number and the edition year open the
NSS positionally, and every other element — the series, the
reaffirmation mark, the co-publisher chain, the `Standard` keyword —
follows as a dot-prefixed modifier that is omitted when absent. The
fleet's lossless form for the same documents is the universal
`urn:pubid:nema:` scheme.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `nema` — **not IANA-registered**; the PubID `nema` flavor's private namespace |
| Assigning authority | none — the form is the fleet's emission, not a NEMA assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission meets it (the dotted modifiers are RFC 8141-legal) |
| Registry context | none; NEMA standards carry the NEMA series designations (`MG`, `MW`, the ANSI `C78` series), the ANSI joint prefixes (`ANSI/NEMA`, `ANSI/ASHRAE/NEMA`) and the reaffirmation marks (`(R2024)`, `(RA2020)`) |

## Scheme structure

Every URN carries the `urn:nema:` lead, the number and the edition
year, then whichever modifiers the record carries, in this order:

```
urn:nema:<number>[:<year>][:series.<series>][:affirm.<kind><year>][:copub.<chain>][:stdword][:<type>]
```

| Segment | Content | Notes |
|---|---|---|
| `<number>` | the standard number within the series, string-kept | `10070`, `01000` (the leading zeros survive), `377`, `250` |
| `<year>` | the edition year | `2026`, `2017`; joined to the number by `-` or `:` on the page (a spelling facet) |
| `series.<series>` | the product-family token | `MG` (Motors and Generators), `MW` (Magnet Wire), `C78` (the dotted ANSI lamp series) — printed case kept |
| `affirm.<kind><year>` | the reaffirmation / supersession mark | `affirm.R2024` (reaffirmed), `affirm.RA2020` (reaffirmed with amendments); identity — the ANSI names |
| `copub.<chain>` | the co-publisher chain ahead of NEMA, downcased and dash-joined | `copub.ansi`, `copub.ansi-ashrae` |
| `stdword` | the `Standard` keyword marker | present when the designation prints the word (`ANSI/ASHRAE/NEMA Standard 201-2016`) |
| `<type>` | the document type key | `standard` — the flavor's only type; the last segment |

### Examples

| URN | Names | Attestation |
|---|---|---|
| `urn:nema:10070:2026:series.MG:standard` | NEMA MG 10070-2026 | attested in the pubid testsuite (7 rows) |
| `urn:nema:250:2014:standard` | NEMA 250-2014 | attested in the pubid testsuite — a bare designation, no series |
| `urn:nema:377:2017:series.C78:copub.ansi:standard` | ANSI/NEMA C78.377-2017 | attested in the pubid testsuite — the dotted series and the co-publisher chain |
| `urn:nema:377:2017:series.C78:affirm.R2024:copub.ansi:standard` | ANSI/NEMA C78.377-2017 (R2024) | attested in the pubid testsuite — the reaffirmation mark |
| `urn:nema:201:2016:affirm.RA2020:copub.ansi-ashrae:stdword:standard` | ANSI/ASHRAE/NEMA Standard 201-2016 (RA2020) | attested in the pubid testsuite — the RA mark, the two-member chain and the keyword (66 characters, the corpus' longest) |
| `urn:nema:01000:2025:series.MW:copub.ansi:standard` | ANSI/NEMA MW 01000-2025 | attested in the pubid testsuite — the store's `ANSI NEMA` space form normalizes to the slash joint prefix |

## Rules that apply to every NEMA URN

- **A modifier is omitted, never emptied.** A bare designation emits
  two segments and the type; no `series.` or `copub.` shell is left
  behind.
- **The series keeps its printed case.** `MG`, `MW` and `C78` are
  emitted as stored, so the URN reconstructs the human form losslessly;
  the series/number separator (` ` or `.`) is a spelling facet and
  stays out of the official URN.
- **The co-publisher chain is dash-joined and downcased.** `ANSI` and
  `ASHRAE` become `copub.ansi-ashrae`; NEMA itself is the publisher and
  never appears in the chain.
- **The affirmation mark is identity.** `(R2024)` and `(RA2020)` name
  different editions of the record — the same attribute names the ANSI
  flavor uses — so they are the one modifier a URN cannot drop.
- **The type closes the URN.** `standard` is the flavor's only type
  key, and the generator writes it last, after every modifier.

## Status in PubID

The PubID `nema` flavor emits this `urn:nema:` scheme on `to_urn`
today (pubid#863). Measured with pubid 2.0.95 over the 7-row testsuite
corpus: 7 parse, 7 render back to their input, 7 emit the URN the
corpus attests, 7 re-parse to the same identifier (7 round-trip, 0
reshape, 0 that do not re-parse, 0 raise, 0 empty, 0 colliding URNs).

The universal `urn:pubid:nema:` scheme is the fleet's lossless form:
the `_type` tokens are `std` (standard) and `id`, the positional core is
the number, and the atoms are `series-`, `year-`, `affirm-`,
`affirmyear-`, `co-` (the co-publisher list) and `pub-`, with the
spelling facets `seriessep`, `datesep` and `stdword` — so
`ANSI/NEMA C78.377-2017 (R2024)` emits
`urn:pubid:nema:std:377:series-C78:year-2017:affirm-R:affirmyear-2024:co-ANSI:f:0.seriessep-.`.
All 7 rows emit and all 7 re-parse. See [the universal PubID URN
scheme](/library/pubid-urn-scheme) for the `urn:pubid:` codec itself.

## See Also

- [ANSI URN scheme (urn:ansi)](/specs/ansi-urn) — the umbrella prefix owner of the joint designations
- [ASHRAE URN scheme (urn:ashrae)](/specs/ashrae-urn) — the other co-publisher of the joint chain
- [URN Mapping Overview](/concepts/urn)
- [NEMA publisher page](/publishers/nema)
