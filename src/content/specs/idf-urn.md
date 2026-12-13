---
title: "IDF URN scheme (urn:idf)"
description: "The PubID-invented URN form the IDF flavor emits on to_urn — the International Dairy Federation has no URN namespace in the IANA registry, so the fleet mints these itself; a positional scheme that leaves an empty type segment on typeless standards, anchors a supplement to its base document's URN and rides the stage iteration as iter-N, attested across the 77-row corpus."
---

# IDF URN scheme (urn:idf)

IDF (the International Dairy Federation) has no URN namespace in the
IANA registry and publishes no URN rule for its standards and reviewed
methods. The `urn:idf:` form documented here is therefore the PubID
fleet's own: the emission of the `idf` flavor's `to_urn`, carrying no
round-trip promise. It is a positional path — the number, the part, the
year, then the stage (or type) abbreviation downcased — and it has two
visible scars: a typeless standard leaves an **empty trailing segment**
(`urn:idf:1:2010:`), and a part keeps its leading dash
(`urn:idf:124:-2:2005:`). A supplement extends its **base document's**
URN with the layer (`:amd:1:2023`), so the URN keeps naming the document
it amends, and a stage iteration rides as an `iter-N` segment. The stage
abbreviation still runs live through the ISO-style stage machine, so the
emitted token often spells a different stage than the input face. The
fleet's lossless form for the same documents is the universal
`urn:pubid:idf:` scheme.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `idf` — **not IANA-registered**; the PubID `idf` flavor's private namespace |
| Assigning authority | none — the form is the fleet's emission, not an IDF assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission meets it (an empty segment is legal NSS-wise, but it is fleet scar, not design) |
| Registry context | none; IDF publications carry the `IDF <number>:<year>` designations, the `IDF/<STAGE> <number>` staged faces and the `IDF RM` reviewed-method series |

## Scheme structure

Every URN carries the `urn:idf:` lead, the number, the part (with its
leading dash), the subpart, the year, the stage iteration (`iter-N`),
and the type (or stage) abbreviation downcased — two-word
reviewed-method tokens emit **space-free** (`awi rm` → `awirm`). A
typeless standard emits no type, leaving the trailing segment empty:

```
urn:idf:<number>:[-<part>]:[-<subpart>]:[<year>]:[iter-<n>]:[<stage-or-type-abbr>]
```

A supplement does not replace the number — it extends its base
document's URN (trailing empty fields dropped) with the supplement
layer, root first:

```
urn:idf:<base-number>:[-<base-part>]:[<base-year>]:<amd|cor>:<ordinal>[:iter-<n>][:<year>][:<languages>]
```

| Segment | Content | Notes |
|---|---|---|
| `<number>` | the document number | `1`, `259`, `125A` (the letter rides in the number) |
| `-<part>` | the part, dash-prefixed | `124-2` emits `-2`; the dash is the shared Base convention for a part |
| `-<subpart>` | the subpart, dash-prefixed | mirrors the part's dash convention |
| `<year>` | the publication year | `2010`, `1988`, omitted when the record has none |
| `iter-<n>` | the stage iteration | `AMD1.2` emits `iter-2` after the year; absent on uniterated stages |
| `<stage-or-type-abbr>` | the stage abbreviation, downcased and space-free | `awi`, `cd`, `dis`, `fdis`, `np`, `prf`, `pwi`, `wd`, `wda`, `wdar`, `wdr`, `awirm`, `cdrm`, `drm`, `fdrm`, `pdrm`; a published standard emits nothing, leaving the empty trailing segment |
| `<amd|cor>:<ordinal>` | the supplement layer | extends the base document's URN; the base's number and year survive |
| `<languages>` | the language codes | comma-joined (`en`), the last segment on a supplement |

### Examples

| URN | Names | Attestation |
|---|---|---|
| `urn:idf:1:2010:` | IDF 1:2010 | attested in the pubid corpus (77 rows) — the typeless standard leaves the empty trailing segment |
| `urn:idf:172:` | IDF 172 | attested in the pubid corpus — a year-less, typeless reference keeps the empty segment |
| `urn:idf:124:-2:2005:` | IDF 124-2:2005 | attested in the pubid corpus — the part keeps its leading dash |
| `urn:idf:125A:1988:` | IDF 125A:1988 | attested in the pubid corpus — the letter rides in the number |
| `urn:idf:145:2023:dis` | IDF/DIS 145:2023 | attested in the pubid corpus — the stage abbreviation downcasts |
| `urn:idf:210:2024:awirm` | IDF/AWI RM 210:2024 | attested in the pubid corpus — the reviewed-method token emits space-free |
| `urn:idf:140:-1:2007:amd:1:2012` | IDF 140-1:2007/AMD 1:2012 | attested in the pubid corpus — a supplement extends its base document's URN; the base number, part and year survive |
| `urn:idf:146:2003:amd:1:iter-2:2023` | IDF 146:2003/AMD 1.2:2023 | attested in the pubid corpus — the stage iteration rides as `iter-2` between the ordinal and the year |
| `urn:idf:146:2003:amd:1:2023:en` | IDF 146:2003/AMD 1:2023(en) | attested in the pubid corpus — the language tail closes a supplement URN |
| `urn:idf:146:` | IDF 146:2003 (all parts) | attested in the pubid corpus — the all-parts wrapper URNs as the document it names (the member's date drops) |

## Rules that apply to every IDF URN

- **The lead is fixed.** `urn:idf:` carries the private namespace; a
  publisher or copublisher replaces the namespace segment
  (`parts[1]`), so a joint face would ride there.
- **A typeless standard emits the empty trailing segment.** The
  generator joins its parts and the absent type leaves `urn:idf:1:2010:`
  — legal, and one of the scheme's visible scars.
- **The part keeps its dash.** `124-2` emits `-2`, mirroring the shared
  Base part convention.
- **The stage is the machine's output, not the input's face.** The
  emitted abbreviation comes from the parsed stage, so `IDF/WDA 60`
  emits `wda` and `IDF/DRM 155` emits `drm`.
- **A reviewed-method token emits space-free.** `AWI RM` emits `awirm`
  and `CD RM` emits `cdrm` — the raw-space spelling the scheme carried
  before pubid#827 is gone (RFC 8141-legal either way; the space-free
  form survives consumers that split the NSS on whitespace).
- **A stage iteration rides as `iter-N`.** `AMD1.2` renders `1.2` on
  the human face and `iter-2` in the URN — on a standalone after the
  year, on a supplement between the ordinal and the year.
- **A supplement extends its base document's URN.** Before pubid#827
  the supplement replaced the number and every supplement of any
  document collided onto one URN (`urn:idf:1:2012:amd:amd:1`); the
  layer is now appended root-first, so the URN keeps naming the
  document it amends and the audit's reshape class is gone.

## Status in PubID

The PubID `idf` flavor emits this `urn:idf:` scheme on `to_urn` today.
Re-measured over the testsuite corpus after pubid#827 (which re-anchored
the supplement layer and removed the raw-space stage tokens): the
corpus is 77 rows (plus 9 rejected forms), every one parses and emits,
and the round-trip audit gives **77 ids, 77 round-trip, 0 reshape, 0
that do not re-parse, 0 raise, 0 empty, 77 distinct URNs, and 0
collisions** — the pre-#827 audit's 47-reshape class (supplements
replacing the base number) is gone.

The universal `urn:pubid:idf:` scheme is the fleet's lossless form: the
`_type` tokens are `all`, `amd`, `cor`, `id`, `is` and `rm`, and — per
the NIST ruling — the `type`, `stage` and `typed_stage` components
serialize every registry field, each field its own atom (`pubbody-`,
`typeabbr-`, `typename-`, `typetypecode-`, `part-`, `year-`,
`stageabbr-`, `stagename-`, `stagestagecode-`,
`stageharmonizedstages-`, `typedstageabbr-`, `typedstagename-`,
`typedstage-`, `typedstagelongabbr-`, `typedstageshortabbr-`,
`typedstagestagecode-`, `typedstagetypecode-`). The URNs therefore run
long; the audit's open finding is that `to_hash` serializes component
internals and reducing them to one identifying value (the ISO
`Components::Code` precedent) would change `to_hash` and need a
relaton-data re-crawl — a separate decision. Landed with issue #670 as
drafted. See [the universal PubID URN scheme](/library/pubid-urn-scheme)
for the `urn:pubid:` codec itself.

## See Also

- [ISO URN Specification (RFC 5141-bis)](/specs/iso-urn) — the stage machine IDF's faces follow
- [URN Mapping Overview](/concepts/urn)
- [IDF publisher page](/publishers/idf)
