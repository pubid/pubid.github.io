---
title: "DOI PFS URN scheme (urn:doi, the compiled dev alias)"
description: "The URN surface of the PFS-compiled doi_pfs flavor — the dev alias of pubid#706, compiled from definitions/doi.pfs. It carries the scheme's canonical wire tag and to_urn namespace, so its pubid-scheme URNs are byte-identical with the coded doi flavor's; a future cutover changes no URN."
---

# DOI PFS URN scheme (urn:doi, the compiled dev alias)

`doi_pfs` is the PFS-compiled dev alias of the doi scheme (pubid#706,
compiled from pubid-grammar's `definitions/doi.pfs`). It registers
beside the coded `doi` flavor so the compiled pipeline can be proven
against the coded flavor without cutover — cutover (replacing `doi`
with the compiled flavor) is a separate, later decision. The alias owns
no URN scheme of its own: its definition declares the scheme's
canonical wire tag (`pubid:doi:resource`) and the scheme's `to_urn`
namespace (`doi`), so a `doi_pfs` identifier's URNs are the coded
flavor's. The scheme itself is documented on the [DOI URN scheme
(urn:doi)](/specs/doi-urn) page.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `doi` — the **IANA-registered** formal namespace of the International DOI Foundation; the definition declares it (`urn.namespace: doi`), so the compiled alias shares it |
| Assigning authority | the International DOI Foundation (the namespace); the fleet's emission is its own convenience form |
| Governing guidance | the IANA formal namespace template; RFC 8141 URN syntax |
| Registry context | the flavor key `doi_pfs` is the alias's own; the scheme's canonical segment is `doi` |
| Inverse | `Pubid.parse_urn("urn:doi")` routes by namespace to the coded `doi` flavor, which declares no `UrnParser` — the namespace-only emission does not re-parse (as on the coded flavor) |

## Scheme structure

The official URN is the coded flavor's degenerate emission — the
namespace and nothing else, because the DOI's NSS (the handle) is not
carried by the official form:

```
urn:doi
```

The pubid-scheme URN is the form that carries the DOI, and the alias
emits it under the scheme's canonical tag:

```
urn:pubid:doi:resource:prefix-<prefix>:suffix-<suffix>
```

| `_type` (the wire tag the definition declares) | token | core | Attested ids |
|---|---|---|---|
| `pubid:doi:resource` | `resource` | — (the prefix and suffix are atoms, there is no positional core) | 3 corpus rows + the definition's examples |
| `pubid:doi:identifier` | `id` | — | 0 (the bare key) |

The declared atoms, in canonical order, are `prefix-` (`prefix`) and
`suffix-` (`suffix`).

### Examples

| Input | Official URN (`to_urn`) | PubID-scheme URN (`to_pubid_urn`) |
|---|---|---|
| `doi:10.1000/182` | `urn:doi` | `urn:pubid:doi:resource:prefix-10.1000:suffix-182` |
| `doi:10.1006/jmbi.1998.2354` | `urn:doi` | `urn:pubid:doi:resource:prefix-10.1006:suffix-jmbi.1998.2354` |
| `doi:10.6028/NIST.2022-04-15.001` | `urn:doi` | `urn:pubid:doi:resource:prefix-10.6028:suffix-NIST.2022-04-15.001` |

All three rows are attested in the pubid testsuite (`tests/doi_pfs`).

## Rules that apply to every doi_pfs URN

- **The compiled alias changes no URN.** Measured with pubid 2.0.95 over
  the 3 corpus rows, `to_s`, `to_hash`, `to_urn` and `to_pubid_urn` are
  byte-identical with the coded `doi` flavor's on every row — the
  definition carries the scheme's canonical tag and namespace, so a
  future cutover changes no URN.
- **The flavor key never enters the URN.** The pubid-scheme URN's flavor
  segment is `doi`; the alias's own schema registers under the flavor
  key `doi_pfs` and never re-registers the coded `doi`.
- **One scheme, one `_type`, one global resolution.** Because the alias
  writes the scheme's canonical `_type` tag, a global `Pubid.from_hash`
  of a `doi_pfs` hash resolves the coded class; the alias's own
  `from_hash` routes the tag back to its `Resource` through its own map.
- **Routing stays with the coded flavor.** `Pubid.parse` keeps routing
  `doi:`-faced strings to the coded `doi` (registry keys sort `doi`
  first; both flavors claim the same prefixes); the alias is reached
  through `Pubid::DoiPfs.parse`.

## Status in PubID

The PubID `doi_pfs` flavor emits the namespace-only `urn:doi` on
`to_urn`, exactly as the coded flavor does. Measured with pubid 2.0.95
over the 3-row testsuite corpus (pubid-testsuite `12ae8809`): 3 parse,
3 render back to their input, 3 emit the URN the corpus attests; none
re-parse (the coded flavor declares no `UrnParser`), and the degenerate
emission collides — all three rows share `urn:doi`, which is not a
usable URN of the registered scheme.

The universal `urn:pubid:doi:` scheme is what covers the flavor: all 3
rows emit and 3 re-parse to their input (3 round-trip, 0 reshape), none
collide; the longest is 64 characters
(`urn:pubid:doi:resource:prefix-10.6028:suffix-NIST.2022-04-15.001`).
See [the universal PubID URN scheme](/library/pubid-urn-scheme) for the
`urn:pubid:` codec itself and [PFS — the PubID Format
Schema](/concepts/pfs) for the compilation model; the parity gate the
alias is proven by is `spec/pubid/doi_pfs/parity_spec.rb` in the gem.

## See Also

- [DOI URN scheme (urn:doi)](/specs/doi-urn) — the coded flavor's scheme page
- [ETSI PFS URN scheme (urn:etsi, the compiled dev alias)](/specs/etsi_pfs-urn) and [CalConnect PFS URN scheme (urn:calconnect, the compiled dev alias)](/specs/calconnect_pfs-urn) — the other dev aliases
- [URN Mapping Overview](/concepts/urn)
- [DOI (PFS) publisher page](/publishers/doi_pfs)
