---
kill_list_scope: canon
---
# makeyourmindup

**The outcome: the publication the creative industries pay to read** on what AI
is doing to how their work makes money. The number that says whether it is
working is publication subscribers. The target is in
[`docs/NORTH_STAR.md`](docs/NORTH_STAR.md), and the latest reading and the one
next step are in [`NOW.md`](NOW.md). Work that wins no reader and keeps no
reader waits behind work that does.

The cover and the editorial canon of the publication. content-engine produces
the publication's content and runs this repository's kill list; the machine
this repository was to hold (watch, score, assemble, dispatch) is superseded
(Ruling, Krish, 2026-10-28: "Content-engine produces content for
makeyourmindup.ai, which is hosted at makeyourmindup repo").

The one public page this repo owns is the cover, in `apps/cover/`. The
publication's weekly content calendar is the publish board: content-engine's view,
drawn live in Control Centre's Content tab, where Krish approves ideas and
publish-ready pieces (Ruling, Krish, 2026-11-11: one live board, in Control Centre; the old board is a read-only archive). content.krishraja.com/board is the read-only archive;
how every actor uses the board is content-engine's `docs/PUBLISH_BOARDS.md`.

## Start here

1. `NOW.md` for where it actually is, the one next step, and what is waiting on
   Krish. Do that step, or clear what blocks it, before starting anything else.
2. `AGENTS.md` for the operating rules and where authority stops.
3. `project-documentation/01_MEDIA_KIT.md` for editorial truth.

## Run the gate

```
node scripts/qa/kill-list.mjs <path> [...]
node scripts/qa/kill-list.mjs --stdin < piece.md
npm test
```

The kill list is deterministic: no model calls, no secrets, no network. **Run it
before any model call.** Spending a draft-gate token on an em dash is waste.

## What is where

Current:

| Read | For |
|---|---|
| [`docs/QUALITY_MANUAL.md`](docs/QUALITY_MANUAL.md) | Before you change something to make it better: each live part's bar, its check, its judge and the last result |
| [`project-documentation/01_MEDIA_KIT.md`](project-documentation/01_MEDIA_KIT.md) | Editorial truth: the reader, the voice, the formats, free and paid |
| [`project-documentation/02_REPO_BRIEF.md`](project-documentation/02_REPO_BRIEF.md) | Who owns what across the repositories, the retired names, the open conflicts |
| [`project-documentation/03_STEP_PLAN.md`](project-documentation/03_STEP_PLAN.md) | The order of the work, and what is superseded |
| [`panel/PANEL.md`](panel/PANEL.md) | The ten judges and the publish bar; the roster is `panel/judges.json` |
| `quality/panel/` | The commissioning rubric and the kill list, as data |
| `scripts/qa/` | The kill list, its self-test, the quality manual's check and the `NOW.md` size tools |
| [`apps/cover/README.md`](apps/cover/README.md) | **The cover**, the publication's front door at makeyourmindup.ai: how it is built and checked. It is a public page, never a dashboard |
| [`apps/cover/substack-kit/README.md`](apps/cover/substack-kit/README.md) | What to paste into Substack: `COPY.md`, `PAID.md`, and `SETTINGS.md`, the checklist with its read-backs |
| [`apps/cover/substack-kit/email-signature/README.md`](apps/cover/substack-kit/email-signature/README.md) | The email signature banner and how to redraw it |
| [`brand-kit/README.md`](brand-kit/README.md) | The News Bill kit: marks, fonts, colours, a web page to start from, the live Substack pictures and covers, the brand book, and how the zip is built |
| `calibration/` | Krish's recorded votes and weights, from one day, 17 September 2026. The only calibration there is |
| [`dry-runs/PITCHES.md`](dry-runs/PITCHES.md) | The pitches, one of three picked; `dry-runs/UNVERIFIED.md` guards their numbers. Whether they still have a job waits on Krish (`NOW.md`) |
| [`docs/HARNESS_CONTEXT.md`](docs/HARNESS_CONTEXT.md) | The shared operating context, written by ai-harness |

Records, for how things came to be and never for how they are now: `docs/history/LOG.md` (what left `NOW.md`),
`docs/decisions/`, `docs/plans/`, `migrations/` (applied to the database on 19 September 2026) and `engine/runs/`.

Superseded or retired, kept so that nobody revives them by accident: `engine/ENGINE_SPEC.md` and
`engine/INTAKE_RUNNER_SPEC.md` (the machine), `apps/machine/`, `docs/brandbooknew/` (the v1.5 brand book) and
`parked/cannes-2026/` (a finished Cannes Lions funnel; see its `PARKED.md`).

## Format mandates are not in this repo

They live in `venture_formats.mandate` in Mindmaker OS, in full prose. A
repository file that restates a mandate is a copy, and the copy drifts while the
table does not.
