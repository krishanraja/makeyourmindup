---
kill_list_scope: canon
---
# Who builds what, and what is still in conflict

Ruling (Krish, 2026-10-28): "content-engine, which is not a mindmake product,
it's a makeyourmindup product", and "Content-engine produces content for
makeyourmindup.ai, which is hosted at makeyourmindup repo".

So content-engine's `plan-week` is the one ideation path. The Watch, Score,
Assemble and Dispatch machine (`engine/ENGINE_SPEC.md`) and its intake runner
(`engine/INTAKE_RUNNER_SPEC.md`) are superseded and will not be built here.
This repository hosts the cover at makeyourmindup.ai and holds the editorial
canon that content-engine runs.

## Who owns what

| Repo | Job | Owns | Never |
|---|---|---|---|
| **makeyourmindup** (here) | The cover and the canon | The cover at makeyourmindup.ai. The editorial canon: the media kit, the panel and its judges, the rubric, the kill list. content-engine runs the kill list from a copy pinned to a commit of this repository (`vendor/makeyourmindup/kill-list/` there). The brand kit, `brand-kit/makeyourmindup-brand-kit.zip`, packaged by `python scripts/brand-kit-v5/build.py` from content-engine's v5 marks, fonts and Drive's Channel art; it draws nothing of its own. | A second ideation engine |
| **content-engine** | Ideation and production | The one ideation path (`plan-week`: the Sunday ideas run, Saturday's good news included), the ideas gate (only Krish's Approve puts an idea on a day; Ruling, Krish, 2026-11-11), the one publish board's view, every piece's research (kept in Drive, `makeyourmindup > 6 Research library`), the interview, the article and both scripts, Teleprompter, production and every asset: the hero assets (article, two cuts, thumbnails, covers) and every derived post (carousels, memes, Notes images and copy, the off-day posts, captions and titles per channel, the weekly edition package), each filed in its post's `3 Posts` folder and handed to Growth finished and approved with captions in the piece manifest (Ruling, Krish, 2026-11-26: "I want everything to be one harmonious engine") | Calling itself Mindmake's |
| **growth-makeyourmindup** | Growing the channel | Posting content-engine's finished assets after Krish approves, scheduling in Buffer, the weekly edition's Substack placement (the Saturday email, Brain Food, since 1 Dec 2026), the off-day posts on Tuesday, Thursday and Saturday (Sunday rests; Ruling, Krish, 2026-11-02), each on the day content-engine's `offday_items` names, since Krish can move one to any day (Ruling, Krish, 2026-11-12), distribution, the subscribe route, metrics and learning, `mix.json` and experiments, the daily engage queue, and performance reported back | Making any asset or writing a caption (Ruling, Krish, 2026-11-26: content-engine makes every asset; Growth grows the channel); any Buffer channel outside its allowlist |
| **control-center** | The desk | The numbers, next actions, checkpoint owners and alarms, go-live decisions; its Content tab is the one live publish board (Ruling, Krish, 2026-11-11), drawn from content-engine's view, where Krish ends each idea in one of five outcomes (Approve, File for later, Reject and learn, Save as a trend, Improve) and approves each piece; an inspiration card he ticks "Act on this" is an instruction (`inspiration_actions`, Ruling, Krish, 2026-11-12) | Writing a pick, a placement or a piece itself: every press goes through content-engine's routes (content-engine `docs/PUBLISH_BOARDS.md`) |
| **ghostwriter** (private) | Krish's first-person writer | Drafts in his first person and never publishes. His book, which carries his byline in its own section of makeyourmindup.ai, apart from the editorial: the one ruled exception to the no-name rule (Ruling, Krish, 2026-12-03; `01_MEDIA_KIT.md`, Voice). The Make Your Mind Up video scripts (`mym_long_script`, `mym_short_script`, `mym_feature`), as the writer content-engine's make-piece Scripts step calls, once the switch-over condition is met: one ghostwriter script has passed every content-engine gate and Krish has approved it. Until then content-engine writes the scripts as it does now. content-engine keeps its gates, Krish's Approve press and the Teleprompter send; krish-voice becomes the final-prose validator (Ruling, Krish, 2026-12-03) | Publishing, sending or posting anything; writing to Teleprompter; putting his name or Mindmake inside a Make Your Mind Up editorial piece |

The table this replaced (2026-09-19) gave this repository the four machine
jobs and Control Center the Sunday board. In Krish's words then: *"content
engine should hold stable machinery, control center holds the UI, and Claude
or Codex should hold anything that is unreliable in a custom UI or expensive
via API."*

## Where the boundary was on 2026-09-19

Superseded on 2026-10-28 (the ruling above): the strategy stays in
content-engine and nothing is extracted to this repository. Kept as the
record of what was measured then. As of 2026-09-19:

- `content-engine/apps/control-plane` is roughly **three quarters strategy and
  desk code by route count, and fifteen of its sixteen crons are strategy**.
  Only `runner_watch` is production.
- The seam between strategy and production is a **single file**,
  `api/content-ideas/[id]/production-brief.ts`, plus one contract,
  `ProductionBriefV1`. That is unusually good news: the extraction follows a
  seam that already exists.
- The cleanest excisable unit is the **arc and shift chain**. `_trendGate.ts`,
  `_cardLint.ts`, `_arcScore.ts`, `_lenses.ts` and `_formats.ts` are pure
  modules with no I/O, and nothing in `packages/` or `apps/{renderer,runner}`
  references any of them.
- The **AEO and Growth lane** in the engine belongs to none of the three. It
  serves a fourth repo and reads sales and SEO tables.

## Retired names, complete

Built with AI, The Money of AI, Mindmaker, Mindmaker Live, Techonomic,
The Builder Economy, inspect.the.build, split.the.bill, lift.the.lid,
Newsflash, Money Trace, The Artifact, First Version, The Third Why.

`makeyourmindup` is **not** retired. It is the publication's own name as of the
17 September 2026 relaunch, and it previously meant the CTRL lead-magnet
surface. A tool that treats it as retired will reject the one name that is now
correct. The same goes for follow.the.money and under.the.hood: both are live
subchannel names again, renamed from split.the.bill and lift.the.lid by Krish
on 2026-09-25.

## Open conflicts. None of these is a tool's to close.

One to three are open. Krish closes each with a dated ruling, recorded here.

**1. The story shape collision: one name left.** `The Artifact` is retired above
and is still one of the nine live story shapes in
`content-engine/apps/control-plane/api/_formats.ts`, whose own header says it
records *"form, not subject"*. It was itself the 2026-08-29 rename **away** from
a retired name. On 2026-09-19 five strings were in both lists; read on
2026-12-21, `Money Trace`, `First Version` and `The Third Why` are not in that
list, and `Follow the Money` became `The Money Trail` on 2026-09-25. Krish
closes this by renaming the shape or allowing the name.

**2. `arc_cards.format` is a story shape, not a format slug.** The fleet brief
calls it a dead taxonomy that should carry `follow_the_money` or `mind_the_gap`.
It should not. Its eight non-null values were written in one batch on
2026-08-26, they appear on both lanes, and writing a publication slug into it
merges two deliberately separate vocabularies. Routing needs a separate column
or the lane, not this one.

**3. Three scoring systems, live at once.** `arc_cards.components` asks whether
an arc is real. `quality/panel/rubric.v1.json` asks whether an idea is worth a
slot. `panel/judges.json` asks whether the work is good enough to ship.
**Three different questions.** Run them in order. Never average them.

**4. The apex domain. Settled.** Ruling (Krish, 2026-09-25): the cover takes the
domain. `makeyourmindup.ai` redirects to `www.makeyourmindup.ai`, which serves
the cover, and the Substack publication is at `home.makeyourmindup.ai` (both
read live on 2026-12-21). It keeps its number here so older references still
land.

## Fleet-wide staleness

On 19 September 2026 the relaunch had reached no sibling repository. The last
column says what a check on 2026-12-21 found. A tool reading one of
them in good faith produces retired-brand work, and the deterministic gate then
blocks that work without explaining where it came from.

| Where | What | State as of 2026-09-19 | Checked 2026-12-21 |
|---|---|---|---|
| `control-center` | Eight labels still carry the two retired publication names, in `VENTURE_FORMATS`, `LANES`, `FACTORY_CHANNELS` and `PUBLIC_SERIES` | **reported**, by `check-content-taxonomy.mts` | not re-counted; `src/lib/publicSeries.ts` still holds the old wordmark label and says it is retired |
| `control-center/NOW.md` | "the publication with its Paid and Built formats"; "Independent Money of AI and Built with AI lenses" | stale | corrected; neither phrase is in the file |
| `content-engine` repo description and `NOW.md` | names both retired formats | stale | corrected; `NOW.md` names them only to warn against them |
| Substack About page and social preview | themindmaker.ai, 30 Under 30, and a retired wordmark on a live public surface | stale, and public | About and description corrected; the preview image was not checked |

**How to fix it.** Not by hand and not from one file. Route the corrections
through `harness-maintainer` with **17 September 2026** as the finding date.
Renaming the storage keys is a coordinated change, not a find and replace:
`paid`, `built`, `money_of_ai` and `built_with_ai` are Supabase CHECK constraint
values and a wire contract with the n8n content factory, which switches on
`target_channel`. Changing one side alone drops a piece into the factory's
fallback branch silently.
