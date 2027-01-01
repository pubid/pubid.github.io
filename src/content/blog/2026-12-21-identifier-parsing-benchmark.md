---
title: "The identifier-parsing benchmark, explained"
date: 2026-12-21T12:00:00Z
author: PubID Team
description: "A versioned task dataset of attested standards-identifier cases, one evaluation protocol, and a leaderboard: canonical exact match, typed-component F1, URN accuracy, rejection accuracy — and why coverage is part of the score."
tags: [benchmark, evaluation]
---

# The identifier-parsing benchmark, explained

You can measure every system that parses standards identifiers against
the same task — the same dataset, the same script, the same bytes. The
[identifier-parsing benchmark](/benchmark) publishes the pubid-testsuite
corpus as a task dataset and ranks submitted engines on a
[leaderboard](/benchmark/leaderboard). This post explains the dataset,
the metrics, and what the current standings say — and do not say. If
you are submitting an engine, the protocol below is what your entry is
measured against.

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
`pubid-benchmark-75414e6.jsonl`:

| | |
| --- | ---: |
| corpus commit | `75414e6` (pubid-testsuite) |
| rows | 143,354 |
| parse rows | 142,813 |
| reject rows | 541 |
| flavors | 57 |
| SHA-256 | `02a96eef…` |

The manifest at [`/benchmark/dataset/manifest.json`](/benchmark/dataset/manifest.json)
records the full commit, the hash and the per-flavor counts, and it
also says what the export left out: 2,181 debt fixtures (attested
cases the reference engine cannot parse yet — roadmap, not negatives),
14,651 normalization pairs, and 0 quarantined records. Excluded rows
are counted in the manifest, never silently dropped. The export reads
only the corpus's committed payloads, so a re-run at the same corpus
commit is byte-identical.

## The metrics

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
6. **Throughput** (informational) — rows per second from one measured
   run of the engine's committed probe. It is not a scored metric: the
   probes differ (Ruby and TypeScript run in-process, the Rust probe
   spawns one CLI process per row), so compare it loosely. The scored
   metrics are the ranking.

The evaluator is the single implementation of the protocol:
`scripts/evaluate-benchmark.mjs` in the site repository. It writes a
`pubid-benchmark/score@1` JSON with the metrics, the slot tallies and
the full per-flavor breakdown. To put your engine on the leaderboard, open a pull
request against
[pubid/pubid.github.io](https://github.com/pubid/pubid.github.io) adding
`src/data/benchmark/scores/<engine>.json` — its provenance is reviewed
and the leaderboard page reads the committed scores at build time.

## The standings today

Three reference engines and an independent baseline are on the board;
coverage is the fraction of dataset rows the submission attempted:

| engine | version | coverage | canonical EM | component F1 | URN | rejection |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| pubid (Ruby) | 2.0.102 | 143,354 / 143,354 | 99.9979% | 100% | 100% | 100% |
| pubid (TypeScript) | 0.1.114 | 143,354 / 143,354 | 99.9979% | 100% | 100% | 100% |
| pubid (Rust) | 0.1.2 @ `24e28987` | 139,593 / 143,354 | 93.75% | 97.09% | 92.34% | 99.08% |
| naive echo baseline | 1.0.0 | 143,354 / 143,354 | 91.47% | 0% | 0% | 0% |

What to read from that table and what not to:

- **The Ruby and TypeScript engines are at parity on this dataset**:
  both answer every row, and 99.9979% of parse rows are exact — three
  IEEE rows miss in both engines (16,363 IEEE parse rows at 99.9817%),
  while the component F1 is 100%: the identity is recovered, the
  canonical render differs in those rows.
- **The Rust row is catching up.** Rust attempts 139,593 of 143,354
  rows: it parses almost the whole dataset, with component F1 at
  97.09%, and the remaining gap is concentrated in a few flavors — the
  per-flavor table on the [leaderboard](/benchmark/leaderboard) shows
  ashrae, adobe and oiml unattempted and api and iec near 68%, which
  is where the porting waves have not reached.
- **The naive echo baseline is the floor.** It echoes each input as its
  own canonical, emits no components and no URN, and never rejects, so
  it scores 91.47% on canonical exact match and zero on everything
  else. A submission that does not beat it is not doing the task.
- **Throughput is informational.** The leaderboard prints rows per
  second where a probe was timed (TypeScript 3,349 rows/s in-process,
  Rust 72 rows/s through one CLI process per row, the naive baseline
  17,090 rows/s); the probes are different harnesses, so read it
  loosely — the scored metrics are the ranking.
- **The dataset is current.** It is versioned by corpus commit
  (`75414e6`), and the reference scores were re-probed at the releases
  named above; a weekly staleness workflow compares the manifest's
  corpus commit against the testsuite main branch and warns when the
  corpus has moved on.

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
