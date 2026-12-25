---
title: "ETSI PFS URN scheme (urn:etsi, the compiled dev alias)"
description: "The URN surface of the PFS-compiled etsi_pfs flavor — the phase-2 dev alias of pubid#706, compiled from definitions/etsi.pfs and bracketed against the fleet's largest corpus. It emits the coded etsi flavor's RFC 8515 urn:etsi scheme and pubid-scheme URNs byte-identically on all 24,718 rows; a future cutover changes no URN."
---

# ETSI PFS URN scheme (urn:etsi, the compiled dev alias)

`etsi_pfs` is the PFS-compiled dev alias of the etsi scheme (pubid#706
phase 2, compiled from pubid-grammar's `definitions/etsi.pfs`). It
registers beside the coded `etsi` flavor so the compiled pipeline can
be proven without cutover — and the etsi corpus is the largest bracket
a compiled flavor is measured against: 24,718 rows. The alias carries
the scheme's canonical wire tag (`pubid:etsi:etsi-standard`) and the
scheme's `to_urn` namespace (`etsi`), so its URNs are the coded
flavor's — RFC 8515's namespace, kept as the coded flavor keeps it. The
scheme itself is documented on the [ETSI URN scheme
(urn:etsi)](/specs/etsi-urn) page.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `etsi` — the **IANA-registered** namespace of the European Telecommunications Standards Institute (RFC 8515, February 2018); the definition declares it (`urn.namespace: etsi`), so the compiled alias shares it |
| Assigning authority | ETSI |
| Governing guidance | RFC 8515 (February 2018); URN syntax RFC 2141 / RFC 8141 |
| Registry context | the flavor key `etsi_pfs` is the alias's own; the scheme's canonical segment is `etsi`; ETSI publications carry the URN in their metadata |
| Inverse | `Pubid.parse_urn("urn:etsi:…")` routes by namespace to the **coded** `etsi` flavor's `UrnParser` — the alias declares no parser of its own |

## Scheme structure

The official URN is the coded scheme, unchanged — the deliverable type
lowercased, the number as printed, the version or edition, the date:

```
urn:etsi:<type>:<code>[:<version>][:<date>]
```

The compiled definition declares the pubid-scheme schema under the
scheme's canonical tags (`pubid:etsi:etsi-standard` and the `id`
key), with the tokens `es` and `id` and the atoms `type-`, `part-`
(the parts list), `minor-`, `year-`, `month-`, `v-` (`version`) and the
edition boolean `isedition-`; the alias's rows carry no facets.

| `_type` (the wire tag the definition declares) | token | core | Example |
|---|---|---|---|
| `pubid:etsi:etsi-standard` | `es` | — (a bare-path core only) | `ETSI EG 200 053 V1.5.1 (2004-06)` |
| `pubid:etsi:identifier` | `id` | — | the bare key |

### Examples

| Input | Official URN (`to_urn`) | PubID-scheme URN (`to_pubid_urn`) |
|---|---|---|
| `ETSI EN 300 001 V1.5.1 (1998-10)` | `urn:etsi:en:300 001:v1.5.1:1998-10` | `urn:pubid:etsi:es:300~20001:type-EN:year-1998:month-10:v-1.5.1` |
| `ETSI EG 200 053 V1.5.1 (2004-06)` | `urn:etsi:eg:200 053:v1.5.1:2004-06` | `urn:pubid:etsi:es:200~20053:type-EG:year-2004:month-06:v-1.5.1` |
| `ETSI ETR 145 ed.1 (1994-10)` | `urn:etsi:etr:145:ed.1:1994-10` | `urn:pubid:etsi:es:145:type-ETR:year-1994:month-10:v-1:isedition-true` |
| `ETSI ETS 300 092-1/A1/C1 ed.1 (1994-04)` | `urn:etsi:ets:300 092-1:ed.1:1994-04` | `urn:pubid:etsi:es:300~20092:type-ETS:part-1:year-1994:month-04:v-1:isedition-true:amd:1:cor:1` — the supplement chain rides the pubid scheme |

All four rows are attested in the pubid testsuite (`tests/etsi_pfs`,
24,718 rows).

## Rules that apply to every etsi_pfs URN

- **The compiled alias changes no URN.** Measured with pubid 2.0.95
  over all 24,718 corpus rows, `to_s`, `to_hash`, `to_urn` and
  `to_pubid_urn` are byte-identical with the coded `etsi` flavor's on
  every row. The three constructs the first compiler could not declare —
  the collection parts (3,772 rows), the `ed.N` edition face (1,833
  rows) and the supplement wrappers (168 rows) — all closed; the alias
  accepts exactly the coded surface (all 15 type tokens, the four number
  shapes, the parts runs, the `/A` and `/C` chains, the `V`-versions and
  the `ed.N` editions) and rejects what the coded flavor rejects.
- **The flavor key never enters the URN.** The official URN leads
  `urn:etsi:` and the pubid-scheme URN's flavor segment is `etsi`; the
  alias's own schema registers under the flavor key `etsi_pfs`, never
  re-registering the coded `etsi`.
- **The code prints as printed, spaces included.** 24,109 of the
  official URNs carry the deliverable number's own space
  (`urn:etsi:en:300 001:…`) — not RFC 8141-legal, and the form never
  percent-encodes; the pubid scheme escapes the space (`300~20001`) and
  carries the parts separately.
- **The supplement faces do not reach the official URN.** An amendment
  or corrigendum row emits its base document's naming with the row's own
  date — so the `/A1/C1` and `/C1` rows of one base collide in the
  official form; the pubid scheme keeps the chain (`:amd:1:cor:1`).
- **Routing stays with the coded flavor.** `Pubid.parse` keeps routing
  `ETSI …` to the coded `etsi`; the alias is reached through
  `Pubid::EtsiPfs.parse`.

## Status in PubID

The PubID `etsi_pfs` flavor emits this `urn:etsi:` scheme on `to_urn`
today, beside the coded `etsi` flavor. Measured with pubid 2.0.95 over
the 24,718-row testsuite corpus (pubid-testsuite `12ae8809`): 24,718
parse, 24,718 render back to their input, 24,718 emit the URN the corpus
attests. Through the coded flavor's `UrnParser`: 22,717 re-parse to the
same identifier (22,717 round-trip, 0 reshape) and 2,001 do not
re-parse — every one of them an `ed.N` edition-face row (1,833 plain,
168 with a supplement chain), the edition segment the inverse grammar
does not take back; 0 raise, 0 empty, 1 colliding URN (the `/A1/C1` and
`/C1` rows of `ETSI ETS 300 092-1 ed.1`, which fold onto the same
base-form URN); the longest URN is 40 characters.

The universal `urn:pubid:etsi:` scheme is the lossless form and the
parity proof: all 24,718 rows emit, 24,718 re-parse to their input
(24,718 round-trip, 0 reshape), none collide; the longest is 93
characters. See [the universal PubID URN scheme](/library/pubid-urn-scheme)
for the `urn:pubid:` codec itself and [PFS — the PubID Format
Schema](/concepts/pfs) for the compilation model; the parity gate the
alias is proven by is `spec/pubid/etsi_pfs/parity_spec.rb` in the gem.

## See Also

- [ETSI URN scheme (urn:etsi)](/specs/etsi-urn) — the coded flavor's scheme page
- [DOI PFS URN scheme (urn:doi, the compiled dev alias)](/specs/doi_pfs-urn) and [CalConnect PFS URN scheme (urn:calconnect, the compiled dev alias)](/specs/calconnect_pfs-urn) — the other dev aliases
- [URN Mapping Overview](/concepts/urn)
- [ETSI (PFS) publisher page](/publishers/etsi_pfs)
