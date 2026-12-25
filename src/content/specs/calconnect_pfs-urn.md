---
title: "CalConnect PFS URN scheme (urn:calconnect, the compiled dev alias)"
description: "The URN surface of the PFS-compiled calconnect_pfs flavor — the acceptance port of pubid#706, compiled from definitions/calconnect.pfs. The definition declares the scheme-canonical schema, so to_urn and to_pubid_urn are byte-identical with the coded calconnect flavor on all 189 corpus rows; a future cutover changes no URN."
---

# CalConnect PFS URN scheme (urn:calconnect, the compiled dev alias)

`calconnect_pfs` is the PFS-compiled dev alias of the calconnect scheme
(pubid#706 §8 — the acceptance port, compiled from pubid-grammar's
`definitions/calconnect.pfs`). It registers beside the coded
`calconnect` flavor so the compiled pipeline can be proven without
cutover. The definition declares the scheme-canonical schema — the
same atoms, tokens and core as the coded flavor — so the compiled twin
emits the coded flavor's `urn:calconnect:` form and its
`urn:pubid:calconnect:` URNs byte-identically. The scheme itself is
documented on the [CalConnect URN scheme
(urn:calconnect)](/specs/calconnect-urn) page.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `calconnect` — the coded flavor's **not IANA-registered** private namespace (not the `cc` shorthand); the definition declares it (`urn.namespace: calconnect`), so the compiled alias shares it |
| Assigning authority | none — the form is the fleet's emission, not a CalConnect assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission meets it |
| Registry context | the flavor key `calconnect_pfs` is the alias's own; the scheme's canonical segment is `calconnect`; CalConnect publications carry the `CC` token and the slash series (`CC/A`, `CC/DIR`, `CC/WD`) |
| Inverse | `Pubid.parse_urn("urn:calconnect:…")` routes by namespace to the **coded** `calconnect` flavor's `UrnParser` — the alias declares no parser of its own |

## Scheme structure

The official URN is the coded scheme, unchanged — the series (printed
case kept), the number and the date, each segment omitted when absent:

```
urn:calconnect:[<series>:]<number>[:<date>]
```

The compiled definition declares the pubid-scheme schema with the
scheme's canonical tokens:

| `_type` (the wire tag the definition declares) | token | core |
|---|---|---|
| `pubid:calconnect:standard` | `std` | `number` |
| `pubid:calconnect:identifier` | `id` | — |

The pubid-scheme atoms carry the series and the calendar date
separately — `series-`, `year-`, `month-`, `day-` — where the official
form carries the date as one segment.

### Examples

| Input | Official URN (`to_urn`) | PubID-scheme URN (`to_pubid_urn`) |
|---|---|---|
| `CC 18011:2018` | `urn:calconnect:18011:2018` | `urn:pubid:calconnect:std:18011:year-2018` |
| `CC/A 0001:2000` | `urn:calconnect:A:0001:2000` | `urn:pubid:calconnect:std:0001:series-A:year-2000` |
| `CC/WD 51017:2024-07-23` | `urn:calconnect:WD:51017:2024-07-23` | `urn:pubid:calconnect:std:51017:series-WD:year-2024:month-07:day-23` |
| `CC 18011` | `urn:calconnect:18011` | `urn:pubid:calconnect:std:18011` |

All four rows are attested in the pubid testsuite (`tests/calconnect_pfs`,
189 rows).

## Rules that apply to every calconnect_pfs URN

- **The compiled alias changes no URN.** Measured with pubid 2.0.95 over
  all 189 corpus rows, `to_s`, `to_hash`, `to_urn` and `to_pubid_urn`
  are byte-identical with the coded `calconnect` flavor's on every row
  — the definition declares the scheme-canonical schema, so a future
  cutover changes no URN.
- **The flavor key never enters the URN.** The official URN leads
  `urn:calconnect:` (never `urn:cc:`) and the pubid-scheme URN's flavor
  segment is `calconnect`; the alias's schema registers under the flavor
  key `calconnect_pfs`.
- **The series keeps its printed case and the number its zeros.** `A`,
  `DIR` and `WD` are emitted as stored; `0001` stays `0001` — the
  official URN reconstructs the human form losslessly.
- **A partial reference has no round-trippable URN.** The trailing
  segments are positional, so a date-less reference's URN
  (`urn:calconnect:18011`) is ambiguous with a series-less dated URN and
  does not parse back — the two non-re-parsing rows of the corpus; the
  pubid scheme carries no such ambiguity.
- **Routing stays with the coded flavor.** `Pubid.parse` keeps routing
  `CC`-faced strings to the coded `calconnect`; the alias is reached
  through `Pubid::CalconnectPfs.parse`.

## Status in PubID

The PubID `calconnect_pfs` flavor emits this `urn:calconnect:` scheme on
`to_urn` today, beside the coded `calconnect` flavor. Measured with
pubid 2.0.95 over the 189-row testsuite corpus (pubid-testsuite
`12ae8809`): 189 parse, 189 render back to their input, 189 emit the URN
the corpus attests; through the coded flavor's `UrnParser` 187 re-parse
to the same identifier (187 round-trip, 0 reshape) and 2 do not
re-parse (the date-less partial references `CC 18011` and
`CC/DIR 10006`); 0 raise, 0 empty, 0 colliding URNs; the longest URN is
34 characters (`urn:calconnect:WD:51017:2024-07-23`).

The universal `urn:pubid:calconnect:` scheme is the lossless form and
the parity proof: all 189 rows emit, 189 re-parse to their input (189
round-trip, 0 reshape), none collide; the longest is 66 characters. See
[the universal PubID URN scheme](/library/pubid-urn-scheme) for the
`urn:pubid:` codec itself and [PFS — the PubID Format
Schema](/concepts/pfs) for the compilation model.

## See Also

- [CalConnect URN scheme (urn:calconnect)](/specs/calconnect-urn) — the coded flavor's scheme page
- [DOI PFS URN scheme (urn:doi, the compiled dev alias)](/specs/doi_pfs-urn) and [ETSI PFS URN scheme (urn:etsi, the compiled dev alias)](/specs/etsi_pfs-urn) — the other dev aliases
- [URN Mapping Overview](/concepts/urn)
- [CalConnect (PFS) publisher page](/publishers/calconnect_pfs)
