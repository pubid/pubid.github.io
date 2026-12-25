---
title: "NISO URN scheme (urn:niso)"
description: "The PubID-invented URN form the NISO flavor emits on to_urn — the National Information Standards Organization has no URN namespace in the IANA registry, so the fleet mints a positional scheme that keeps the printed order (the 2005–2006 year-first series included); a perfect round-trip sheet over the 35 Crossref-sampled ids."
---

# NISO URN scheme (urn:niso)

NISO (the National Information Standards Organization) has no URN
namespace in the IANA registry and publishes no URN rule for its
Recommended Practices and Technical Reports. The `urn:niso:` form
documented here is therefore the PubID fleet's own: the emission of
the `niso` flavor's `to_urn` and the inverse of its `UrnParser`,
carrying no external registration. It is a three-segment positional
scheme — the series word, the number, the edition year — whose one
design decision is to keep the order the identifier prints: the
2005–2006 series wrote the year first (`NISO RP-2005-02`), and its URN
writes the year first too, so the URN round-trips where a
number-first normalization would not. The fleet's lossless form for
the same documents is the universal `urn:pubid:niso:` scheme.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `niso` — **not IANA-registered**; the PubID `niso` flavor's private namespace |
| Assigning authority | none — the form is the fleet's emission, not a NISO assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission meets it |
| Registry context | none; NISO publications carry the `NISO RP-` and `NISO TR-` designations, and their DOIs under Crossref prefix 10.3789 (the fleet's fixture source) |

## Scheme structure

Every URN carries the `urn:niso:` lead, the series word, and the
record's segments in its printed order:

```
urn:niso:<rp|tr>:<number>:<year>        (the current series — number first)
urn:niso:<rp|tr>:<year>:<number>        (the 2005–2006 series — year first)
urn:niso:<rp|tr>:<number>               (a bare series reference — no year)
```

| Segment | Content | Notes |
|---|---|---|
| `rp` / `tr` | the series word, downcased | `rp` (Recommended Practice) or `tr` (Technical Report); the `_type` token is the same word |
| `<number>` | the series number, string-kept | `30`, `06` (the leading zero survives), `02` |
| `<year>` | the edition year | `2020`, `2017`, `2005`; omitted when the record carries none (`NISO RP-30`) |

### Examples

| URN | Names | Attestation |
|---|---|---|
| `urn:niso:rp:30:2020` | NISO RP-30-2020 | attested in the gem's pass fixtures (Crossref deposits, 35 ids) |
| `urn:niso:tr:06:2017` | NISO TR-06-2017 | attested in the gem's pass fixtures — the TR series, zero-padded number |
| `urn:niso:rp:2005:02` | NISO RP-2005-02 | attested in the gem's pass fixtures — the year-first series keeps its order |
| `urn:niso:rp:30` | NISO RP-30 | attested in the gem's pass fixtures — a bare series reference omits the year |

## Rules that apply to every NISO URN

- **The printed order is the URN order.** A year-first record emits
  the year first; the generator reads the record's `year_first` flag
  rather than normalizing, so the inverse parser reconstructs the
  printed identifier losslessly.
- **The number is a string.** `TR-06` and `RP-02` keep their zero
  padding in the URN as they do on the page.
- **The series word is the type.** `rp` and `tr` are both the URN's
  second segment and the flavor's two `_type` tokens — there is no
  separate type segment to omit.
- **A missing year is an omitted segment, never an empty one.** The
  generator rejects empty segments, so `urn:niso:rp:30` has no
  trailing colon.

## Status in PubID

The PubID `niso` flavor emits this `urn:niso:` scheme on `to_urn`
today. The flavor has no testsuite corpus directory yet — its ground
truth is the gem's own fixture list, 35 ids sampled from NISO's
Crossref deposits. Measured with pubid 2.0.95 over those 35 ids: 35
parse, 35 render back to their input, 35 emit a URN that re-parses to
the same identifier (35 round-trip, 0 reshape, 0 that do not re-parse,
0 raise, 0 empty, 0 colliding URNs); the longest URN is 19 characters
(`urn:niso:rp:10:2010`). Joint `ANSI/NISO` designations
(`ANSI/NISO Z39.88-2004 (R2010)`) are not this flavor's — they stay
in the `ansi` flavor (relaton#45).

The universal `urn:pubid:niso:` scheme is the fleet's lossless form:
the `_type` tokens are `rp` and `tr`, the positional core is the
number, and the atoms are `year-` (the edition year) and the
`yearfirst-` facet — so the 2005–2006 order rides as an explicit
spelling facet (`urn:pubid:niso:rp:02:year-2005:f:0.yearfirst-true`)
while the current series is `urn:pubid:niso:rp:30:year-2020`. All 35
rows emit and all 35 re-parse. See [the universal PubID URN
scheme](/library/pubid-urn-scheme) for the `urn:pubid:` codec itself.

## See Also

- [ANSI URN scheme (urn:ansi)](/specs/ansi-urn) — the joint ANSI/NISO designations
- [NIST URN scheme (urn:nist)](/specs/nist-urn) — the sibling US standards body
- [URN Mapping Overview](/concepts/urn)
- [NISO publisher page](/publishers/niso)
