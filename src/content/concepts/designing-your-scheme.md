---
title: "Designing Your Scheme"
description: "The publisher's guide to designing a PubID scheme — the decisions a body makes when it formalizes its identifier grammar against the metaschema: publisher identity, document types, numbering, editions, stages, supplements, rendering, URN mapping, citation and open/closed design."
---

# Designing Your Scheme

Every publisher that formalizes its identifier grammar with PubID
makes the same set of decisions. This page is that decision path: what
each choice is, what the fleet's own schemes chose, and what breaks
when a choice is skipped. The worked tables, worked examples and a
fill-in checklist live in the [detailed design guide](/adopt/guide);
what follows is the reasoning behind them.

## A scheme is a set of decisions

An identifier scheme is not a string format — it is a small model of
the publisher's documents. The [metaschema](/concepts/metaschema)
names the shared elements (publisher, document type, number, part,
year, edition, stage, supplement, language, and the relations between
them); a publisher's scheme decides which of them apply, how each is
spelled, and how they combine. The dimensions below are the questions
that decision has to answer, in the order they usually arise.

## Publisher identity

The publisher code is the namespace every identifier starts with, and
it will appear in citations for as long as the standard exists.
Choose a code that is stable, recognizable and unique in the fleet;
confirm it does not collide with an existing
[publisher](/publishers). Once published, the code never changes — its
stability is what makes it a namespace rather than a label.

Two decisions sit beside the code itself. If the body co-publishes —
`ISO/IEC`, `ISO/ASTM`, the three-way `ISO/IEC/IEEE` — the joint form
must be defined, and the order of the copublishers is part of the
identifier (the first is the lead: `ISO/IEC` and `IEC/ISO` are two
different identifiers in practice). And a body with a historical name
— NIST was the NBS before 1988 — must decide whether legacy
identifiers remain valid and how they map onto the current code. The
publisher identity is also what becomes the URN namespace; see the
mapping dimension below.

## Document types

List what the body actually publishes — standards, technical reports,
specifications, guides, handbooks, workshop agreements, draft
documents — and give each a key, a title and an abbreviation. The
fleet spans the full range: SAE publishes one document type, ASTM
nine, ISO eighteen. The schema should enumerate the types the way the
body does, including the subtypes that are variants of a base type
(BSI's aerospace series, a "Technical Report" under a "Standard").

Two choices drive the shape. First, is the type explicit in the
identifier or implicit? ISO prints the type word for TR, TS, PAS and
implicitly for the IS; NIST always shows its series code; some
publishers let the number carry the type. Second, is the type list
open? It is: a scheme is open for extension — a new document type is a
new entry, not a rewriting of the parser rules that already exist.

## Numbering

The numbering scheme is how a document is named inside its type.
Sequential numbers (`ISO 9001`), a series plus number (`NIST SP
800-53`), a letter series plus number and year (`ASTM E2938-15`), or a
version-bearing code (`ETSI EN 301 419 V1.1.1`) are all live patterns
in the fleet. Whatever the pattern, the number is permanent: a
withdrawn number is never reissued, and gaps in the sequence are
normal.

Multi-part documents add the part dimension: whether a part is hyphen-
joined (`ISO 9001-1`), word-joined (`NIST SP 800-57 Part 1`) or
dotted (`ITU-T G.992.1`), how deep parts can nest, and whether leading
zeros are significant. The scheme must state each of these
positively — a parser resolves what the scheme declares, never what it
guesses.

## Editions and revisions

An identifier does not name a document in the abstract; it names an
edition of it. The fleet has three models, and they are not
interchangeable:

- an **edition year** (`ISO 9001:2015`) — the year is the edition
  indicator, and the undated form means "the current edition";
- a **revision number** (`NIST SP 800-53 Rev. 5`) — the revision is
  part of the identity and a prefix or short form (`r5`) mirrors it;
- a **reapproval year** (`ASTM E2938-15(2023)`) — the original year
  plus the year the edition was reconfirmed without change.

The scheme must say whether an undated citation is valid, whether the
edition and the revision are one concept or two, and what supersession
means: when a new edition replaces an old one, both remain valid
identifiers — an edition is a distinct document, not a mutable row.

## Development stages and drafts

Not every publisher has a public lifecycle. A body that publishes its
documents directly can skip this dimension entirely; a body with a
formal review process must model it. ISO's harmonized stages run from
the preliminary work item to the published standard, and its
**typed stages** fuse the stage and the type into one abbreviation (a
Draft Technical Report is a DTR, not a DIS-stage TR). IEEE numbers its
drafts (the project prefix `P` and a draft number), BSI and CEN carry
typed draft prefixes; other bodies publish a draft designator that is
distinct from the numbered edition.

The decision is which stages are visible enough to carry in the
identifier — the
[draft designator](/concepts/draft-designator) and the
[stage words](/concepts/stage-words) pages draw that line — whether a
draft identifier is valid for citation, and how a typed stage is
spelled. Whatever the model, a draft and the published standard it
becomes are two identities, related rather than equal.

## Supplements

Supplements — amendments, corrigenda, addenda, errata, updates — are
where most schemes get ambiguous. The scheme must say which supplement
kinds exist, whether each carries its own number and year (an
amendment is published once under its ordinal, and its year is part of
its identity), how supplements refer to their base, whether they can be
chained (a corrigendum to an amendment to a standard), and whether a
supplement can exist standalone (`AMD 11015`) or only attached to a
base.

Supplements also inherit context: a correction to one part of a
multi-part standard belongs to that part. The
[identifier relations](/concepts/identifier-relations) describe how a
supplement composite relates to its base — an edition of the
consolidated document, not an edition of the bare standard.

## Rendering styles

One identity, several faces. A scheme can render its identifiers in a
long bibliographic form, an abbreviated form, a short inline form, a
machine-readable form, a URN and a structured record — all from the
same data. The design question is which styles the publisher's readers
need and which spelling is the canonical one: the reference renderer's
output that the testsuite corpus pins. The canonical render must be
lossless enough that re-parsing it recovers the identity — the
[lossless faces](/concepts/lossless-faces) principle — and an alias
spelling that normalizes into another face must say how many rounds it
takes.

## Machine interchange: URN mapping and JSON

The metaschema's machine form has two halves. The first is the
**URN**: wherever the publisher has a registered namespace, the
identifier maps to it (`urn:iso:std:`, `urn:ietf:rfc:`); where it does
not, the fleet mints a form of its own. Whatever the official scheme,
the `urn:pubid:` scheme is the lossless companion every flavor emits —
a typed URN that round-trips to the exact identity, with a bijective
slug form for HTTP paths. The [URN mapping](/concepts/urn) page and
the per-flavor pages under [Specs](/specs) carry the mappings; the
design decision is which segments the official URN keeps and what the
lossless form carries.

The second half is the **structured record**: the canonical hash, with
the `_type`-tagged document model the parsers and serializers share.
It is the identity the URN and the human faces both derive from, and
the form a consumer stores.

## Citation and ISO 690

An identifier earns its place in a citation. ISO 690 — the
bibliographic-reference guidelines — asks that a reference carry the
creator, the designation (series and number), the date and the edition
statement, and a persistent identifier. A good scheme makes the short
form sufficient to identify the document unambiguously, makes the
edition explicit, and gives the URN as the persistent identifier; the
detailed mapping from PubID elements to ISO 690 fields is in the
[design guide](/adopt/guide).

## Open/closed design

The last dimension is how the scheme grows. It must be **open for
extension, closed for modification**: adding a document type, a
stage or a rendering style adds a declaration; it never changes an
identifier already in print. In the fleet that is a registry (a new
type is a new entry in the scheme's type list), an additive grammar
(the new alternative is appended, the existing rules are untouched),
and additive renderers (a new output style is a new method). A
deprecated type or stage stays parseable for as long as the documents
that carry it exist.

The [PubID Format Schema](/concepts/pfs) makes this literal: a scheme
can be declared as data and compiled — grammar, renderer, URN schema
and conformance set from one definition — so the design decisions
above are the declaration itself.

## Next

- [Designing Your PubID Scheme](/adopt/guide) — the detailed 12-dimension guide with worked tables, examples and the decision checklist
- [The Metaschema](/concepts/metaschema) and [Anatomy of a PubID](/concepts/anatomy)
- [PubID Algebra](/concepts/algebra) and [Identifier Relations](/concepts/identifier-relations)
- [URN Mapping](/concepts/urn) and the [per-flavor URN scheme pages](/specs)
- [PFS — the PubID Format Schema](/concepts/pfs)
