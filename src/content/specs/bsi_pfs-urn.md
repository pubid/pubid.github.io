---
title: "BSI PFS URN scheme (urn:bsi, the compiled module-composition twin)"
description: "The URN surface of the PFS-compiled bsi_pfs flavor — the module-composition proof flavor of pubid#706 (ISO/IEC inner formats, the EN overlay, the national prefix, the supplement core). It emits the coded bsi flavor's urn:bsi scheme and pubid-scheme URNs byte-identically on all 853 corpus rows; the compiled twin changes no URN."
---

# BSI PFS URN scheme (urn:bsi, the compiled twin)

`bsi_pfs` is the PFS-compiled module-composition flavor of BSI
(pubid#706 §4 — the first module-composition proof flavor, compiled
from pubid-grammar's `definitions/bsi.pfs`). It is a peer of the coded
`bsi` flavor, registered beside it under its own flavor key, and it
owns no URN scheme of its own: its `to_urn` emits the coded flavor's
`urn:bsi:` form and its `to_pubid_urn` emits the `urn:pubid:bsi:`
scheme with the scheme's canonical wire tags. This page records what
the compiled twin adds to that scheme's record — the parity
measurement, the dispatch by namespace, and the schema the definition
declares. The scheme itself is documented on the
[BSI URN scheme (urn:bsi)](/specs/bsi-urn) page.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `bsi` — the coded flavor's **not IANA-registered** private namespace; the definition declares it (`urn.namespace: bsi`), so the compiled twin shares it |
| Assigning authority | none — the form is the fleet's emission, not a BSI assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint |
| Registry context | none; the flavor key `bsi_pfs` is the compiled twin's own, the scheme's canonical segment is `bsi` |
| Inverse | `Pubid.parse_urn("urn:bsi:…")` routes by namespace to the **coded** `bsi` flavor's `UrnParser` — the compiled twin declares no parser of its own |

## Scheme structure

The official URN is the coded scheme, unchanged — the publisher body,
the number, the part, the date, the type and typed stage, with one
tail per attached supplement of a consolidated identifier:

```
urn:bsi:<publisher>[:<prefix>]:<number>[:-<part>][:-<subpart>][:<year|date>][:v<edition>][:<type>][:stage.<code>]
<base-URN>:amd:<n>[:<year>]  |  <base-URN>:cor:<n>[:<year>]     (a consolidated identifier)
```

The compiled definition declares the pubid-scheme schema with a type
row per composed family, all under the scheme's canonical tags:

| `_type` (the wire tag the definition declares) | token | core | Example |
|---|---|---|---|
| `pubid:bsi:british-standard` | `bs` | number | `BS 1016-107.2:1991` |
| `pubid:bsi:adopted-european-norm` | `aen` | — | `BS EN 1073-2:2002` |
| `pubid:bsi:adopted-international-standard` | `ais` | — | `BS IEC 60747-8:2000` |
| `pubid:bsi:consolidated-identifier` | `consol` | — | `BS 10125:2014+A1:2016` |
| `pubid:bsi:published-document` | `pd` | number | `PD 5730` |
| `pubid:bsi:publicly-available-specification` | `pas` | number | `PAS 003:1994` |
| `pubid:bsi:draft-document` | `dd` | number | `DD 136-2:1986` |
| `pubid:bsi:technical-specification` | `ts` | number | `TS 1:1995` |
| `pubid:bsi:standalone-amendment` | `sa` | number | `AMD 11015` |
| `pubid:bsi:amendment` / `pubid:bsi:corrigendum` | `amd` / `cor` | number | the supplement wrappers of a consolidated bundle |

The declared atoms, in canonical order, are `pub-` (the publisher
body), `part-`, `year-`, the adopted node and the consolidated `ids`,
followed by `edges-` — the relations edge of issue #806, with which a
consolidated bundle states `edges-consolidates-((<first member>))`.
The codec composes nested nodes root-first along the wrapper's uniform
`base` slot, so an adoption encodes the origin document's chain under
the wrapper's type token.

### Examples

| Input | Official URN (`to_urn`) | PubID-scheme URN (`to_pubid_urn`) |
|---|---|---|
| `BS 1016-107.2:1991` | `urn:bsi:bs:1016:-107.2:1991` | `urn:pubid:bsi:bs:1016:part-107.2:year-1991` |
| `BS EN 1073-2:2002` | `urn:bsi:bs:1073:-2:2002` | `urn:pubid:bsi:cencenelec.en:1073:part-2:year-2002:aen` — the adopted EN's chain under the `aen` token |
| `DD CEN ISO/TS 12180-1:2007` | `urn:bsi:dd:12180:-1:2007` | the `dd` publisher body leads the official URN |
| `PAS 003:1994` | `urn:bsi:bs:003:1994:pas:stage.published` | `urn:pubid:bsi:pas:003:year-1994:typeabbr-PAS:…` — the type and typed-stage atoms ride as their own atoms |
| `AMD 11015` | `urn:bsi:bs:11015` | `urn:pubid:bsi:sa:11015` — the standalone-amendment row places `sa` over a positional number core |
| `BS 10125:2014+A1:2016` | `urn:bsi:bs:10125:2014:amd:1:2016` | `urn:pubid:bsi:consol:ids-(bsi:bs:10125:year-2014),(bsi:bs:10125:year-2014:amd:1:year-2016):edges-consolidates-((bsi:bs:10125:year-2014))` |

All six rows are attested in the pubid testsuite (`tests/bsi_pfs`, 853
rows).

## Rules that apply to every bsi_pfs URN

- **The compiled twin changes no URN.** Measured with pubid 2.0.95 over
  all 853 corpus rows, `to_s`, `to_hash`, `to_urn` and `to_pubid_urn`
  are byte-identical with the coded `bsi` flavor's on every row — the
  definition carries the scheme's canonical tags and namespace, so a
  future cutover changes no URN.
- **The flavor key never enters the URN.** The official URN leads
  `urn:bsi:` and the pubid-scheme URN's flavor segment is `bsi`; the
  `_pfs` key is a registry key only (the pubid schema registers under
  the flavor key `bsi_pfs`, never re-registering the coded `bsi`).
- **Dispatch is by namespace, to the coded parser.** `Pubid.parse_urn`
  maps `urn:bsi:` to the coded `bsi` flavor's `UrnParser`; the compiled
  twin inherits the coded scheme's inverse, and with it the coded
  scheme's round-trip profile.
- **An adoption reads its identity through the adopted document.** The
  official URN of `BS EN 1073-2:2002` is the EN's number, part and year;
  the pubid-scheme URN keeps the adopted chain explicit under the
  wrapper's token — the two forms carry different amounts of the same
  document, by design.

## Status in PubID

The PubID `bsi_pfs` flavor emits this `urn:bsi:` scheme on `to_urn`
today, beside the coded `bsi` flavor. Measured with pubid 2.0.95 over
the 853-row testsuite corpus (pubid-testsuite `12ae8809`): 853 parse,
853 render back to their input, 853 emit the URN the corpus attests.
Through the coded flavor's `UrnParser`, 131 re-parse to the same
identifier, 186 reshape (the adoption wrappers and the consolidated
`+A` faces that the official form folds onto their base — `BS EN
111000:1993` comes back as `BS 111000:1993`, `BS 10125:2014+A1:2016`
as `BS 10125:2014/A1:2016`) and 536 do not re-parse (the part-bearing
and type-bearing faces the inverse grammar rejects); 2 URNs collide (a
fragment row folds onto its base — `urn:bsi:bs:60601:-1` for
`BS EN IEC 60601-1/FRAG1`, `/FRAG2` and `/FRAG11`); the longest URN
is 53 characters.

The universal `urn:pubid:bsi:` scheme is the lossless form and the
parity proof: all 853 rows emit, 853 re-parse to their input (853
round-trip, 0 reshape), none collide; the longest is 1,106 characters
(the consolidated `PAS 24:2022+A1:2024` bundle, whose members each carry
the type and typed-stage atoms). See [the universal PubID URN
scheme](/library/pubid-urn-scheme) for the `urn:pubid:` codec itself
and [PFS — the PubID Format Schema](/concepts/pfs) for the compilation
model.

## See Also

- [BSI URN scheme (urn:bsi)](/specs/bsi-urn) — the coded flavor's scheme page
- [CEN PFS URN scheme (urn:cen, the compiled twin)](/specs/cen_pfs-urn) — the other module-composition flavor
- [URN Mapping Overview](/concepts/urn)
- [BSI (PFS) publisher page](/publishers/bsi_pfs)
