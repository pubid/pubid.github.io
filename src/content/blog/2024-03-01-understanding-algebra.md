---
title: Understanding PubID Algebra — How Standards Documents Relate
date: 2024-03-01T12:00:00Z
author: PubID Team
description: "How PubID algebra encodes relations between standards documents — amendments, editions, parts, projects and adoptions — as typed data rather than string heuristics."
---

# Understanding PubID Algebra — How Standards Documents Relate

Standards documents don't exist in isolation. They have relationships: amendments modify base standards, corrigenda fix errors, standards come in multiple parts, and one publisher may adopt another's standard. **PubID algebra** gives these relationships formal structure.

## Why Algebra Matters

Without a formal model of identifier relationships:

- You can't programmatically find all amendments to a standard
- You can't determine that `ISO 9001:2015/Amd 1:2024` is a supplement to `ISO 9001:2015`
- You can't identify adopted standards like `BS ISO 9001:2015` as British Standard's adoption of the ISO original
- You can't bundle related documents for procurement or reference

A relational model turns each of those into a question a computer can answer: given two identifiers, is one a supplement of the other, an edition of the same document, a sibling part, a draft of the published standard, or an adoption? PubID encodes the answers as typed relations on the identifier object, not as string heuristics.

## The Core Relations

### Amendment

An amendment **modifies** a base standard by adding, changing, or deleting specified elements.

| Publisher | Example |
|-----------|---------|
| ISO | `ISO 9001:2015/Amd 1:2024` |
| IEC | `IEC 61131-3:2013/AMD1:2019` |
| CEN | `EN 196-3:2005+A1:2008` |

The syntax varies by publisher — ISO separates the amendment with a slash and a spelled-out `Amd`, IEC uses `/AMD1`, CEN and BSI encode it as a `+A1` suffix, IDF writes `/AMD 1` — but the relation is the same: the amendment names the document it amends and its own ordinal and year.

### Corrigendum

A corrigendum **corrects** technical or editorial errors without adding new content.

| Publisher | Example |
|-----------|---------|
| ISO | `ISO 9001:2015/Cor 1:2016` |
| IEC | `CISPR 16-1-3:2004/COR1:2006` |
| CIE | `CIE 232:2019/Cor1:2020` |
| IDF | `IDF 148-1:2008/COR 1:2009` |
| CCSDS | `CCSDS 121.0-B-1-S Cor. 1` |
| ETSI | `ETSI ETR 053/C1 ed.2` |

### Addendum

An **addendum** is a legacy supplement type, still used in older ISO documents and by ASHRAE.

| Publisher | Example |
|-----------|---------|
| ISO | `ISO 2789:2006/Add 1:2008` |
| ASHRAE | `ASHRAE Addendum a to Guideline 1.4-2019` |

### Part

Multi-part standards are **related** through part numbers.

| Publisher | Example |
|-----------|---------|
| ISO/IEC | `ISO/IEC 17031-1:2020` (Part 1) |
| IEEE | `IEEE Std 802.3-2018` |

A reference to *all parts* of a standard is a relation too: `ISO 9001 (all parts)` covers every part in the series, and CSA writes the same intent as `CSA N285.6 SERIES:23`.

### Adoption

One publisher may **adopt** another's standard, often with national modifications.

| Publisher | Example |
|-----------|---------|
| BSI | `BS ISO 9001:2015` (UK adoption of ISO) |
| CEN | `EN ISO 13485:2016` (European adoption of ISO) |
| CSA | `CAN/CSA-ISO 9001:2016` (Canadian adoption) |

The adopted standard is a full identifier in its own right — `BS ISO 9001:2015` is not a British standard with an odd name, but the British Standard whose content is the ISO text. The wrapper and the adopted document are two identities; the algebra links them.

### Consolidated

A consolidated version incorporates all amendments into the base standard, and a value-added publication wraps a base identifier with a delivery-format suffix.

| Publisher | Example |
|-----------|---------|
| IEC | `IEC 60950-1:2005+AMD1:2009+AMD2:2013 CSV` |
| CEN | `EN 196-3:2005+A1:2008` |

IEC's value-added suffixes are their own small vocabulary: `CSV` (consolidated), `CMV` (compiled maintenance), `RLV` (redline, showing changes against the previous edition) and `SER` (serial). IEEE has redline identifiers (`IEEE Std 802.3-2018 - Redline`); BSI appends delivery-format suffixes such as `PDF`, `TC` (tracked changes) and `BOOK`. These are not separate document types — they are different product forms of the same document, and the algebra keeps the base identity intact underneath.

### Drafts, bundles, and internal documents

A **draft** is its own identity, marked with a stage: `ISO/DIS 45001`, `ISO/CD 26000`, `IEEE P802.3bf/D3.0`, `NIST SP 800-53 Rev. 5 (Draft)`. A **document bundle** groups several documents under one identifier (`BS A 242-A 245:1974+A1:2017`, `CAN/CSA-C22.2 NO. 60601-1-6:11 + A1:15 + A2:21`, `CIE 198-SP1.1:2011,198-SP1.2:2011`). A committee **internal document** such as `ISO/TC 176 N 1000` or the BSI draft `14/30300822 DC` is modeled as well — it is a real identifier that circulates, even though it is not a publication.

## Editions, supplements, and composites: the distinction that matters

Three relations look alike and are not interchangeable.

- An **edition** is the same document re-issued: `ISO 9001:2008` and `ISO 9001:2015` are two editions of one document, and when the later arrives the earlier is withdrawn. The year on an ordinary standard says *which edition you hold*.
- A **supplement** does not replace what it modifies — it alters it, and the two stay current together. `BS 7273-4:2015/A1:2021` is amendment 1 of BS 7273-4:2015: a document that exists alongside the base, not instead of it.
- A **composite** names the document *as of* a supplement state: `BS 7273-4:2015+A1:2021` reads "BS 7273-4:2015, as amended by A1 (2021)". Two composites of one base — `+A1:2021` and `+A2:2023` — differ by what they incorporate, so they are editions of the consolidated document, not "the same identifier with a different year".

Two rules follow. The supplement's year is part of its **identity**: an amendment is published once under its ordinal, so `+A1:2022` cannot exist as a later edition of `+A1:2021`. And supersession is not edition: the chain `BS 7273-4:2015` → `+A1:2021` → `+A2:2023` is a supersession series, but a composite does not supersede its bare base — the base remains a valid reference.

## Relationships printed on the identifier

Some relations are written into the identifier itself, as parenthetical annotations. IEEE and ANSI identifiers carry the richest set: `IEEE Std 802.3-2018 (Revision of IEEE Std 802.3-2015)` is a revision of the previous edition; `ANSI C57.12.22-1993 (R1998)` is a reaffirmation; others record that a document supersedes, incorporates, adopts, redesignates or was previously designated as another. A single identifier may carry several at once:

```
ANSI N42.18-2004 (Reaffirmation of ANSI N42.18-1980; Redesignation of ANSI N13.10-1974)
```

This document is simultaneously a reaffirmation of one standard and a redesignation of another. PubID parses those clauses into structured relationship data rather than leaving them as text.

## The algebra in the library

In the PubID Ruby library, algebraic relations are first-class objects. A supplement keeps its base under the uniform `base` accessor, and carries its own ordinal and year:

```ruby
id = Pubid::Iso.parse("ISO 10231:2003/Amd 1:2015")
id.base.number   # => "10231"  (the base document)
id.number        # => "1"      (the amendment's ordinal)
id.date.year     # => "2015"
```

An adoption is a wrapper around the adopted document, and the same `base` accessor reaches it:

```ruby
id = Pubid::Bsi.parse("BS ISO 8601:2019")
id.base          # => the adopted ISO identifier
```

Relations are answered by predicates rather than by string comparison:

```ruby
amd  = Pubid::Iso.parse("ISO 9001:2015/Amd 1:2020")
base = Pubid::Iso.parse("ISO 9001:2015")
amd.supplement_of?(base)   # => true

a1   = Pubid::Bsi.parse("BS 7273-4:2015+A1:2021")
a2   = Pubid::Bsi.parse("BS 7273-4:2015+A2:2023")
a1.edition_of?(a2)         # => true  (prior edition of the consolidated document)
a1.dated_version_of?(a2)   # => false (differs by incorporation, not just date)
```

The predicate set is small and each member answers one question: `supplement_of?` and `has_supplement?` for the supplement relation, `edition_of?` and `dated_version_of?` for editions, `sibling_of?` for same-document-different-part, `draft_of?` for drafts, `includes?` for an all-parts collection, and `related_to?` for any of the above. A predicate whose relation does not apply returns `false` rather than raising.

## Learn More

- [PubID Algebra reference](/concepts/algebra) — All relation types with examples
- [Identifier Relations](/concepts/identifier-relations) — Editions, supplements, and supersession
- [Identifier Relationships](/concepts/relationships) — Narrative relationships printed on identifiers
- [API Reference](/library/api) — The predicates that implement these relations
- [Browse publishers](/publishers/) — Per-publisher algebra support
- [Library Quick Start](/library/quick-start) — Start parsing identifiers
