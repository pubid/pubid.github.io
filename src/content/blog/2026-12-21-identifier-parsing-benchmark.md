---
title: "The identifier-parsing benchmark, explained"
date: 2026-12-21
author: PubID Team
description: "A versioned task dataset of attested standards-identifier cases, one evaluation protocol, and a leaderboard: canonical exact match, typed-component F1, URN accuracy, rejection accuracy — and why coverage is part of the score."
tags: [benchmark, evaluation]
---

# The identifier-parsing benchmark, explained

Every system that parses standards identifiers can be measured against
the same task — the same dataset, the same script, the same bytes. The
[identifier-parsing benchmark](/benchmark) publishes the pubid-testsuite
corpus as a task dataset and ranks submitted engines on a
[leaderboard](/benchmark/leaderboard). This post explains the dataset,
the five metrics, and what the current standings say — and do not say.

## The task

The dataset is JSONL, one row per line. Every row carries an **input
string** and a **flavor** (the publisher grammar the engine must apply).
The engine answers either:

- **parse** — recover the identity: the **canonical render** (the human
  form the reference engine emits), the **typed components** (the
  identity's facet map, keyed as the corpus records them) and the
  **URN** (where one is defined); or
- **reject** — the input is not a valid identifier under the flavor.

The dataset carries two kinds of rows: the **parse** rows (each
corpus case's canonical human form plus every alias spelling attested
for it, all expecting the one canonical identity) and the **reject**
rows (the corpus's negative fixtures — inputs attested to be rejected
under the flavor, including inputs valid under a *different* publisher:
the flavor label is part of the task).

The versioned dataset shipped with the site today is
`pubid-benchmark-fc998f4.jsonl`:

| | |
| --- | ---: |
| corpus commit | `fc998f4` (pubid-testsuite) |
| rows | 140,418 |
| parse rows | 139,859 |
| reject rows | 559 |
| flavors | 52 |
| SHA-256 | `de8df292…` |

The manifest at [`/benchmark/dataset/manifest.json`](/benchmark/dataset/manifest.json)
records the full commit, the hash and the per-flavor counts. The
export reads only the corpus's committed payloads, so a re-run at the
same corpus commit is byte-identical.

## The five metrics

All metrics are computed over the **whole dataset**: a row absent from
a predictions file is *unattempted* and counts as a miss — a submission
cannot score by cherry-picking.

1. **Canonical exact match** — the prediction's canonical render equals
   the expected one byte-exact: no case folding, no space
   normalization. `IEC 62304:2006/Amd 1:2015` is a hit;
   `…/AMD 1:2015` is a miss.
2. **Typed-component F1** — micro-averaged F1 over component slots
   (each top-level key of the expected `components` object is one
   slot). A slot matches when the key exists and the values are equal
   after normalization: objects key-sorted, arrays order-sensitive,
   scalars exact.
3. **URN round-trip accuracy** — over parse rows whose expected URN is
   non-null: the predicted URN equals the expected URN byte-exact.
4. **Rejection accuracy** — over reject rows: the prediction is
   `reject`.
5. **False rejection rate** (informational) — over parse rows: the
   fraction predicted as `reject`. It is reported because an
   all-reject engine maximizes rejection accuracy while scoring zero
   elsewhere.

The evaluator is the single implementation of the protocol:
`scripts/evaluate-benchmark.mjs` in the site repository. It writes a
`pubid-benchmark/score@1` JSON with the metrics, the slot tallies and
the full per-flavor breakdown. To enter the leaderboard, open a pull
request against
[pubid/pubid.github.io](https://github.com/pubid/pubid.github.io) adding
`src/data/benchmark/scores/<engine>.json` — its provenance is reviewed
and the leaderboard page reads the committed scores at build time.

## The standings today

Three reference engines are on the board; coverage is the fraction of
dataset rows the submission attempted:

| engine | version | coverage | canonical EM | component F1 | URN | rejection |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| pubid (Ruby) | 2.0.65 | 140,418 / 140,418 | 99.9979% | 100% | 100% | 100% |
| pubid (TypeScript) | 0.1.81 | 140,418 / 140,418 | 99.9979% | 100% | 100% | 100% |
| pubid (Rust) | 0.1.0 @ `3d13723f` | 56,509 / 140,418 | 35.51% | 52.30% | 35.61% | 39.18% |

What to read from that table and what not to:

- **The Ruby and TypeScript engines are at parity on this dataset**:
  both answer every row, and 99.9979% of parse rows are exact — three
  IEEE rows miss in both engines (16,367 IEEE parse rows at 99.9817%),
  while the component F1 is 100%: the identity is recovered, the
  canonical render differs in those rows.
- **The Rust row is a coverage story, not an accuracy story.** Rust
  attempts 56,509 of 140,418 rows (30 of the fleet's flavors are
  ported); unattempted rows count as misses by protocol, so its
  headline exact match is low. Read the per-flavor table on the
  [leaderboard](/benchmark/leaderboard) for the flavors it does carry.
- **The dataset is pinned** to corpus `fc998f4` (2026-12-08) while the
  testsuite main is newer; the scores name releases from the same
  round (Ruby 2.0.65, TS 0.1.81, Rust `3d13723f`). A refresh to the
  current corpus — and a staleness gate so this is visible — is
  tracked in [pubid.github.io#62](https://github.com/pubid/pubid.github.io/issues/62).

## Why publish a benchmark at all

Because "we parse standards identifiers" is a claim that should be
checkable. The task is versioned by corpus commit; the protocol has one
implementation; the dataset bytes, the evaluator and the score files
are all in public repositories. If another parser can beat these
numbers, the leaderboard should say so — that is the point.

## Read on

- [The identifier-parsing benchmark — protocol](/benchmark)
- [The leaderboard](/benchmark/leaderboard)
- [The implementations matrix](/implementations) — which engine carries which flavor
- [The state of PubID at the end of 2026](/blog/2026-12-20-state-of-pubid-2026)
