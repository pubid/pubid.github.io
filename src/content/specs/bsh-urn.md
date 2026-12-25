---
title: "BSH URN scheme (urn:bsh)"
description: "The PubID-invented URN form the BSH flavor emits on to_urn — Germany's federal maritime agency has no URN namespace in the IANA registry, so the fleet mints a one-shape scheme over the BSH-Nr.; a perfect round-trip sheet over the 9 pass ids of relaton-data-bsh."
---

# BSH URN scheme (urn:bsh)

BSH (the Bundesamt für Seeschifffahrt und Hydrographie — the Federal
Maritime and Hydrographic Agency of Germany) has no URN namespace in
the IANA registry and publishes no URN rule for its nautical
publications. The `urn:bsh:` form documented here is therefore the
PubID fleet's own: the emission of the `bsh` flavor's `to_urn` and the
inverse of its `UrnParser`, carrying no external registration. It is
the smallest scheme in the fleet — one shape, one segment — because a
BSH designation is the smallest designation in the fleet: the BSH-Nr.,
a numeric publication number and nothing else. The fleet's lossless
form for the same documents is the universal `urn:pubid:bsh:` scheme,
which here carries exactly the same information.

## Namespace ID

| Element | Value |
|---|---|
| Namespace ID (NID) | `bsh` — **not IANA-registered**; the PubID `bsh` flavor's private namespace |
| Assigning authority | none — the form is the fleet's emission, not a BSH assignment |
| Governing guidance | none published; RFC 8141 URN syntax is the only external constraint, and the emission meets it |
| Registry context | none; BSH publications carry the BSH-Nr. (the number printed with the publisher token — `BSH 20061`), which is also the primary docidentifier of relaton-data-bsh |

## Scheme structure

Every URN carries the `urn:bsh:` lead, the type word `publication` (the
flavor's only document type), and the BSH-Nr. as a string:

```
urn:bsh:publication:<number>
```

| Segment | Content | Notes |
|---|---|---|
| `publication` | the type word | fixed — every BSH identifier is a `pubid:bsh:publication` |
| `<number>` | the BSH-Nr., string-kept | `20061`, `2010`; the number is a string, so a leading zero survives (`BSH 00000` emits `urn:bsh:publication:00000`) |

### Examples

| URN | Names | Attestation |
|---|---|---|
| `urn:bsh:publication:20061` | BSH 20061 | attested in the gem's pass fixtures (relaton-data-bsh, 9 ids) |
| `urn:bsh:publication:20001` | BSH 20001 | attested in the gem's pass fixtures |
| `urn:bsh:publication:2010` | BSH 2010 | attested in the gem's pass fixtures |
| `urn:bsh:publication:5000` | BSH 5000 | attested in the gem's pass fixtures |

## Rules that apply to every BSH URN

- **One shape.** The flavor has one document type and one positional
  segment; there is no stage, date, edition or supplement to carry, so
  no URN ever has an optional tail.
- **The number is a string.** The BSH-Nr. is never coerced to an
  integer — `00000` and `0` would otherwise be the same document.
- **The URN round-trips.** The scheme's whole surface is one segment,
  so nothing can reshape on the way back: every emitted URN parses to
  the identifier that produced it.

## Status in PubID

The PubID `bsh` flavor emits this `urn:bsh:` scheme on `to_urn` today.
The flavor has no testsuite corpus directory yet — its ground truth is
the gem's own fixture list, the nine primary docidentifiers of
relaton-data-bsh. Measured with pubid 2.0.95 over those nine ids: 9
parse, 9 render back to their input, 9 emit a URN that matches the
fixture, 9 re-parse to the same identifier (9 round-trip, 0 reshape, 0
that do not re-parse, 0 raise, 0 empty, 0 colliding URNs).

The universal `urn:pubid:bsh:` scheme is the fleet's lossless form:
the `_type` tokens are `publication` (`pubid:bsh:publication`, the
document type) and `id` (`pubid:bsh:identifier`, the bare key), the
positional core is the number, and the scheme declares no atoms —
`BSH 20061` emits `urn:pubid:bsh:publication:20061`. All nine rows emit
and all nine re-parse. See [the universal PubID URN
scheme](/library/pubid-urn-scheme) for the `urn:pubid:` codec itself.

## See Also

- [IHO URN scheme (urn:mrn:iho)](/specs/iho-urn) and [IALA URN scheme (urn:mrn:iala)](/specs/iala-urn) — the maritime neighbors
- [WMO URN scheme (urn:mrn:wmo:pub)](/specs/wmo-urn) — the assigning-authority MRN pattern BSH does not use
- [URN Mapping Overview](/concepts/urn)
- [BSH publisher page](/publishers/bsh)
