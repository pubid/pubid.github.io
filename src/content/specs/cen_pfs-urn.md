---
title: "CEN PFS URN scheme (urn:cen, the compiled composition twin)"
description: "The URN surface of the PFS-compiled cen_pfs flavor — the NSB port of pubid#706, compiled from definitions/cen.pfs. It emits the coded cen_cenelec flavor's urn:cen scheme and pubid-scheme URNs byte-identically on all 200 corpus rows, with zero pinned rows; the compiled twin changes no URN."
---

# CEN PFS URN scheme (urn:cen, the compiled twin)

`cen_pfs` is the PFS-compiled composition of the coded `cen_cenelec`
flavor (pubid#706 §4 — the NSB port, compiled from pubid-grammar's
`definitions/cen.pfs`). The composed definition models the full declared
surface: the EN, HD, ENV, ES, CR, CWA, TS, TR and guide families, the
draft stages, the amendment and corrigendum wrappers, the consolidated
bundles, the adopted-base dispatch and the six tail-facet features the
cen absorption added to the language (sheet, interpretation sheet,
draft amendment, adopted edition). It is a peer flavor registered beside
the coded one and owns no URN scheme of its own — it emits the coded
flavor's `urn:cen:` form and the `urn:pubid:cencenelec:` scheme, with
the scheme's canonical wire tags. The scheme itself is documented on
the [CEN-CENELEC URN scheme (urn:cen)](/specs/cen_cenelec-urn) page.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `cen` — the coded flavor's **not IANA-registered** private namespace; the definition declares it (`urn.namespace: cen`), so the compiled twin shares it |
| Assigning authority | none — the form is the fleet's emission, not a CEN/CENELEC assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission does not always meet it (one raw-space row — an ETSI-style spaced EN number) |
| Registry context | none; the flavor key `cen_pfs` is the compiled twin's own, the scheme's canonical segment is `cencenelec` (the coded flavor's key) |
| Inverse | `Pubid.parse_urn("urn:cen:…")` routes by namespace to the **coded** `cen_cenelec` flavor's `UrnParser` — the compiled twin declares no parser of its own |

## Scheme structure

The official URN is the coded scheme, unchanged — publisher group,
inlined adopted MR string, number and part, sheet, year, typed stage,
interpretation sheet, draft amendment, and the consolidated `plus`
chain:

```
urn:cen:<publisher-group>[:<adopted-MR-string>:]<number>[-<part>][:sheet:<n>][:<year>][:stage.<code>][:is:<n>[:<year>]][:amd[:<n>[:<year>]][:stage.<code>]]
<base-URN>:plus:amd:<n>[:<year>]     (a consolidated identifier marks each member with plus)
```

The compiled definition declares the pubid-scheme schema under the
scheme's canonical tags — `pubid:cencenelec:european-norm`,
`pubid:cencenelec:adopted-european-norm`, … — with the tokens `en`,
`aen`, `hd`, `env`, `es`, `cr`, `cwa`, `tr`, `ts`, `guide`, `amd`,
`cor`, `consol`, `fragment`, `id` and the five spelling facets
`partsep`, `issep`, `isyearsep`, `damdsep`, `damdyearsep`. The declared
atoms are `pub-`, `co-`, `part-`, `sheet-`, `year-`, `v-`, `stage-`,
`adopted-`, `ids-`, `edges-` (issue #806's `edges-consolidates-((<first
member>))`), `ed-`, `is-`, `isyear-`, `damdstage-`, `damdnum-` and
`damdyear-`.

### Examples

| Input | Official URN (`to_urn`) | PubID-scheme URN (`to_pubid_urn`) |
|---|---|---|
| `EN 12464-1:2011` | `urn:cen:en:12464-1:2011` | `urn:pubid:cencenelec:en:12464:part-1:year-2011` |
| `CEN ISO/TS 21003-7:2008` | `urn:cen:cen:iso:ts:21003-7:2008` | `urn:pubid:cencenelec:aen:pub-CEN:adopted-(iso:ts:21003:part-7:year-2008)` |
| `CEN/CLC Guide 25:2023` | `urn:cen:cen-clc:25:2023` | `urn:pubid:cencenelec:guide:25:pub-CEN:co-CLC:year-2023` |
| `EN 60038/A1 FRAG2` | `urn:cen:en:60038:amd:1:frag:2` | `urn:pubid:cencenelec:en:60038:amd:1:fragment:2` |
| `EN 13250:2014+A1:2015` | `urn:cen:en:13250:2014:plus:amd:1:2015` | `urn:pubid:cencenelec:consol:ids-(cencenelec:en:13250:year-2014),(cencenelec:amd:1:year-2015):edges-consolidates-((cencenelec:en:13250:year-2014))` |
| `CLC/TS 50131-2-8:2012 IS1-2014` | `urn:cen:clc:50131-2-8:2012:is:1:2014` | the interpretation-sheet tail of the corpus |

All six rows are attested in the pubid testsuite (`tests/cen_pfs`, 200
rows).

## Rules that apply to every cen_pfs URN

- **The compiled twin changes no URN.** Measured with pubid 2.0.95 over
  all 200 corpus rows, `to_s`, `to_hash`, `to_urn` and `to_pubid_urn`
  are byte-identical with the coded `cen_cenelec` flavor's on every row
  — zero pinned rows, zero reshaped emissions. The boundary between the
  two was moved by extending the compiler, never by editing fixtures.
- **The flavor key never enters the URN.** The official URN leads
  `urn:cen:` and the pubid-scheme URN's flavor segment is `cencenelec`;
  the `_pfs` key is a registry key only (the pubid schema registers
  under the flavor key `cen_pfs`, never re-registering the coded
  `cen_cenelec`).
- **The part join is always a dash in the URN** — even where the
  printed part separator is a dot (`HD 384.7.711` → `urn:cen:hd:384-7.711:…`)
  — while the printed separator rides the `partsep` facet in the pubid
  scheme.
- **A consolidated identifier marks each member with `plus`.** The
  adopted document inlines its MR string with the dots and underscores
  mapped to colons (`CEN ISO/TS 21003-7` → `cen:iso:ts:21003-7`); an
  amendment or corrigendum is a tail (`:amd:…`, `:cor:…`) and a
  fragment the final `:frag:<n>`.
- **The published stage never prints; the draft stages do.** The typed
  stage appears only when it is not `published` (`stage.final_proposal`
  for `FprEN`, `stage.proposal` for `prEN`); the draft amendment's stage
  reads the same way (`stage.final_proposal` for `FprA1`).
- **Dispatch is by namespace, to the coded parser.** `Pubid.parse_urn`
  maps `urn:cen:` to the coded `cen_cenelec` flavor's `UrnParser`; the
  compiled twin inherits the coded scheme's inverse, and with it the
  coded scheme's round-trip profile.

## Status in PubID

The PubID `cen_pfs` flavor emits this `urn:cen:` scheme on `to_urn`
today, beside the coded `cen_cenelec` flavor. Measured with pubid
2.0.95 over the 200-row testsuite corpus (pubid-testsuite `12ae8809`):
200 parse, 200 render back to their input, 200 emit the URN the corpus
attests. Through the coded flavor's `UrnParser`: 89 re-parse to the
same identifier, 75 reshape (the amendments, corrigenda and
consolidated bundles the official form folds onto their base — `EN
13250:2000/A1:2005` comes back as `EN 13250:2000` — plus the guide
rows the inverse reads without the `Guide` word, `CEN Guide 1` →
`CEN 1`, and the CEN/CLC reports and specifications it reads without
their type word, `CEN/CLC/TS 17880:2022` → `CEN/CLC 17880:2022`), 36 do
not re-parse (the adopted rows whose inlined MR string the inverse
grammar does not take back, the draft-stage and interpretation-sheet
tails); 1 URN collides (three interpretation-sheet spellings of one
document — `CLC/TS 50131-2-8:2012 IS1-2014`, `IS1:2014` and
`/IS1:2014` — emit `urn:cen:clc:50131-2-8:2012:is:1:2014`), and 1 URN
carries a raw space (`EN 302 326-2 V2.2.1:2026`, an ETSI-style spaced
number inside an EN designation, emits `urn:cen:en:302 326-2:2026` —
not RFC 8141-legal, and the form never percent-encodes); the longest
URN is 57 characters
(`urn:cen:en:iso:10077-1:2006:plus:cor:2009:plus:cor:2:2009`).

The universal `urn:pubid:cencenelec:` scheme is the lossless form and
the parity proof: all 200 rows emit, 200 re-parse to their input (200
round-trip, 0 reshape), none collide; the longest is 222 characters
(the consolidated `EN ISO 10077-1:2006+AC:2009+AC2:2009` bundle). See
[the universal PubID URN scheme](/library/pubid-urn-scheme) for the
`urn:pubid:` codec itself and [PFS — the PubID Format
Schema](/concepts/pfs) for the compilation model.

## See Also

- [CEN-CENELEC URN scheme (urn:cen)](/specs/cen_cenelec-urn) — the coded flavor's scheme page
- [BSI PFS URN scheme (urn:bsi, the compiled twin)](/specs/bsi_pfs-urn) — the other module-composition flavor
- [URN Mapping Overview](/concepts/urn)
- [CEN-CENELEC (PFS) publisher page](/publishers/cen_pfs)
