---
kill_list_scope: canon
repo: krishanraja/makeyourmindup
product: makeyourmindup
as_of: 2026-12-02
head: 45f76de
lifecycle: building
production_url: https://makeyourmindup.ai
state_doc: project-documentation/03_STEP_PLAN.md
history_log: docs/history/LOG.md
truth_files: [project-documentation/01_MEDIA_KIT.md, panel/judges.json, quality/panel/rubric.v1.json, quality/panel/kill-list.v1.json]
authority_order: [venture_formats.mandate in Mindmaker OS, project-documentation/01_MEDIA_KIT.md, panel/PANEL.md, project-documentation/03_STEP_PLAN.md, engine/ENGINE_SPEC.md, AGENTS.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
never_publish: [the Supabase project ids, any credential or secret name, the cron secret, any reader verdict tied to a person]
---
# makeyourmindup: where it is right now

## What it is

makeyourmindup is AI news for the creative industries, every morning: a daily
Edition at makeyourmindup.ai, pieces built as 5 Whys (since 24 Nov 2026), and
one Saturday email to every subscriber.

Positioning (approved by Krish, 27 Nov 2026):

- Why it exists: "makeyourmindup exists so the people who make the work, and the businesses around them, use AI rather than get used by it: what it lets them make, earn and express, and who gets paid."
- Why the creative industries: "These industries run on creativity, and AI is changing how creative work makes money: who gets paid, what it costs, who wins the market. Our AI Music breakdown showed how much these readers want that explained."
- What makes it different: "We don't hand you a verdict. Every piece climbs five whys from one story to how the money moves, so you make your own mind up. Positive about what AI lets makers do, honest about who gets paid."

This repo hosts its cover at
makeyourmindup.ai and holds its editorial canon: the media kit, the panel and its
judges, the rubric and the kill list. content-engine produces the publication's content and runs that kill list from a pinned copy
(Ruling, Krish, 2026-10-28: "Content-engine produces content for
makeyourmindup.ai, which is hosted at makeyourmindup repo"). The machine this
repo was to hold (watch, score, assemble, dispatch) is superseded by
content-engine's `plan-week`, the one ideation path.

## Who it is for and why it matters for Mindmake

The reader is the people who make the calls or make the work in the creative,
arts, music, entertainment, media and sports industries (Krish, 26 Nov 2026;
content-engine `config/beat.json`).

The channel's first job is top of funnel for mind/make, and the funnel is
indirect. Purpose ranked funnel first while success ranked direct conversion
fifth, which reads as reputation converting on its own timeline. Nobody
optimises this channel for click-through. Its second job is public proof that
the operator opens the machine rather than talking about it. Its third is its
own revenue through paid subscriptions.

## Where it is right now (as of 2026-12-02)

<!-- north-star-state {"week_of": "2026-10-26", "week_target": null, "current": null, "current_as_of": null, "current_source": null, "urgency": 4, "urgency_reason": "not measured yet (no Substack reading)"} --> **North Star number: U4, far behind.** Publication subscribers: not measured yet (no Substack reading), against week one set by the first reading this week, on the way to 50,000 by 27 December 2027. A bold swing every day; work that does not move the number waits.

Lifecycle is `building`. The machine will not be built here: on 2026-10-28
Krish made content-engine the one place ideas are found, judged and made
(`project-documentation/02_REPO_BRIEF.md`, "Who owns what"), and
`engine/ENGINE_SPEC.md` and `engine/INTAKE_RUNNER_SPEC.md` are marked
superseded. What landed on 2026-09-19 and 20 is the canon, which until then
existed only as Claude artifacts from 17 and 18 September and in no repository
at all; content-engine runs its kill list.

**Live.** Since 2026-09-25 `makeyourmindup.ai` redirects to
`www.makeyourmindup.ai`, which serves the cover from `apps/cover/` (`73735f5`,
ruling Krish 2026-09-25: the cover takes the domain, and the Cannes funnel stays
offline until mm-ctrl hosts it). `apps/cover/README.md` says how it deploys and
what regenerates its assets. The v5 brand kit is
`brand-kit/makeyourmindup-brand-kit.zip`, built by `python
scripts/brand-kit-v5/build.py --content-engine <checkout>`. This
paragraph was corrected on 2026-09-26; it had still described the Cannes funnel
as live.

**No name in the repository or on the cover; Substack still names him.**
Since 2026-10-29 the kill list vetoes his name, its spellings and his handles
(`personal_name`), and the cover and Substack kit speak as "we", with no
byline, Person node, founder, "Written by" line or link to his own accounts;
the cover's metadata is Organization JSON-LD and `llms.txt` cites the
publication. The cover shows Substack, YouTube and Instagram only: TikTok and
X have no tile, because their only accounts are his own. The live cover is
deployed that way (read live on 2026-11-12: no name anywhere on the page, the
photos served as `editor-*.jpg`). Substack's own pages still name him in their
title, author and contributor until he changes its settings.

**Built and not live.** The canon in this repo: the media kit, the panel, the
rubric, the kill list and its executable check, the format specs and the
recorded calibration. The format vocabulary is in the database and enforced
there: three subchannels in `venture_formats` (`kind = subchannel`), a
`general` holding lane, an `either` row, the `format_aliases` rename ledger,
and six foreign keys with `_was` columns (`migrations/2026-09-19-*.sql`,
applied and read back). `intake_items` is live in Mindmaker OS with 623 rows
(the migration lives in control-center, `20260919120000_one_intake.sql`), and
its runner, specified in `engine/INTAKE_RUNNER_SPEC.md`, is superseded and
will not be built.
`apps/machine/slate-page/` holds the phone-first ruling page template and how a
verdict travels; `apps/machine/` has no jobs in it.

**Superseded, not started.** The four jobs. The dry runs gated the machine's
template (`calibration/2026-09-17-dry-run-picks.json` records one of three
subjects picked); they still settle three decisions the media kit marks open
(a verdict in the written piece, what is fixed in the template, a name per
format on shorts); whether they keep that job now that content-engine makes
the pieces is Krish's (below).

**Elsewhere, and load bearing.** The strategy machinery runs in
`krishanraja/content-engine` under `apps/control-plane` and stays there: the
extraction to this repo planned on 2026-09-19 is cancelled by the 28 October
ruling.

**Not ours to fix.** Every arc card written on 2026-09-18 carries a null
format because none of them was ever composed. The content-engine key once
reported rejected here works: its fact gate and judges metered hundreds of
Anthropic calls with none failed from 9 to 12 November (`meter_daily`).

- the opener's three stacked cards start their words at one inset and keep them inside the card on short laptop screens (three-line headlines across a wider measure, the question shown once there is room), and the layout audit now fails if a card's words run past it. The manifesto page lines its wordmark up with the heading, sets the heading in Fraunces in sentence case and runs the text beside it on a wide screen. Six headline font options from the brand kit are mocked, waiting on a pick. (2026-12-02)
- one of the publication's own pieces now sits among the three stories every day, laid out like the news stories with no badge: a piece from the last three days goes first, otherwise the best piece for today's industries goes second, otherwise the pieces rotate by day. Its label is its industry and its link reads "Read the piece on Substack". Piece questions written by content-engine (#1078) replace the Substack subtitle with a question in the same tone as the news, from the 3 Dec edition; until then the piece card shows its title only. (2026-12-02)
- on a draft pull request, waiting on Krish's yes: the desktop front page opens on "Who gets paid when AI makes the work?" with today's three beside it, and as the reader scrolls the introduction steps aside and the same three cards grow into the front page; a manifesto page at /why ("Why makeyourmindup exists"), linked as "Why us" from the opener, the footers and the phone menu. The plain-word ticker, the self-trimming NOW.md and the readable shares page (#83) are live. (2026-12-02)
- on a draft pull request, waiting on Krish's yes: the share ticker, its board and the shares page read in plain words (company names, "up 1.9%", "Prices at 2 Dec close", "Creative business shares"; no index level or ticker symbols up front), and scripts/qa/now-trim.mjs, run by .github/workflows/now-trim.yml after every closeout fold, moves NOW.md's oldest entries to docs/history/LOG.md so main stays under the size cap by itself. (2026-12-02)
- on a draft pull request, waiting on Krish's yes: buttons say two words at most, the Overview market tile reads in plain words, the phone bar carries the logo and wordmark with the date and industry filter as the first card, every card stretches, springs and swipes, and every picture slot always shows a picture (its industry's photograph when a story has none or its image fails). The layout audit now enforces the two-word buttons and the always-a-picture rule. (2026-12-02)
- Live since #81 (2 Dec): light and dark mode (Auto follows the device, his choice is remembered), the Overview panel that drops from the top, one of his Substack pieces always on the page with its real date, and the archive listing each day with the stories it led on.
- the brand kit README names Outfit as the video caption face (content-engine holds the font) and no longer gives Archivo the captions. (2026-12-01)
- The sign-up is called Brain Food: Weekly Digest everywhere on the site, with an animated chomping icon; the play button is gone from the bar; pulling the phone edition down now refreshes it, with no second mark behind it. (2026-12-01)
- The phone edition leads with the wordmark and motto again, in DM Mono labels on grained ink, under a frosted bar; Brain Food on a phone is a dark panel from the top that never grabs focus or moves the page; the section pages are on ink with the wordmark, and Creative 24 shows its last stored prices with their date until an edition publishes. (2026-12-01)
- On a phone makeyourmindup.ai is now the card edition: today's three as picture cards, every story a row with its thumbnail, a card per story with Next story, an industries menu with pictures, and a Brain Food button; desktop keeps the calm layout. (2026-12-01)

## What changed recently

- 2026-12-01 Brain Food: Weekly Digest, the chomping icon and pull to refresh (2026-12-01).

## What is next and what is waiting on Krish


- Next (2026-12-02): pick a headline font from the six mocks, then it goes on the opener and the manifesto.
Waiting on Krish, none of which a tool should answer:

- **Change Substack's byline, author, copyright, footer, sender and second
  admin settings.** The cover is already redeployed and names nobody; until
  then Substack's pages still name him.
- **Paste the swapped days into Substack.** The short description, the About
  page and the welcome email in `apps/cover/substack-kit/COPY.md`, and the
  free-tier benefits in `PAID.md`, changed on 2026-10-05; Substack has no API.

- **Move the Cannes funnel to mm-ctrl.** A migration, not a Vercel setting.
  `parked/cannes-2026/PARKED.md` holds the destination and the facts. It has
  been offline since 2026-09-25, when the cover took the domain; its last
  deployment is the cover's rollback (`apps/cover/README.md`).
- **Rotate the credentials** shared in chat on 2026-09-19 plus the five the VPS
  audit named. No code change substitutes for it.
- **Whether the dry runs still have a job.** They gated the machine's
  template; the machine is superseded. They could still calibrate the panel
  against his picks, or be retired. follow.the.money and mind.the.gap are
  unpicked.
- **The story shape collision.** Five names are retired publication formats in
  the fleet brief and live story shapes in content-engine's `api/_formats.ts`.
  Listed in `project-documentation/02_REPO_BRIEF.md`.
- North Star check (2026-12-02): holds.

## Read next

- `project-documentation/01_MEDIA_KIT.md` settles editorial truth: reader,
  voice, formats, the device, the week, the kill list, and what is still open.
- `panel/PANEL.md` settles who judges the work, on what, and the publish bar.
- `project-documentation/03_STEP_PLAN.md` settles the order of the work and
  which gates block which phase.
- `engine/ENGINE_SPEC.md` records the machine that was superseded on
  2026-10-28, and what it was not allowed to become.
- `project-documentation/02_REPO_BRIEF.md` settles who owns what across the
  repositories, and lists the open conflicts.
- `AGENTS.md` settles the operating rules and where authority stops.

## Do not trust

- `apps/machine/` as a scheduled machine. Its four slate stages have been run
  once, by hand. They reproduced the week they produced until under.the.hood
  became a fixed Monday slot on 2026-09-26; `engine/runs/2026-W38` keeps the
  week as it was picked. Nothing in it runs
  on a schedule yet, and no draft, derivative or send is built by it: the
  derivative plan on each card is a proposal about what should be made, not a
  thing that was made.
- **`parked/cannes-2026/**`** in its entirety, as a description of anything
  current. Parked 2026-09-19. It is a Cannes Lions funnel on a different
  Supabase project and it ranks against a category vocabulary retired on
  2026-08-27. Its own `PARKED.md` says so.
- **Any claim that the publication runs two formats.** Ruling (Krish,
  2026-09-19): it runs **three subchannels**, `follow_the_money`, `mind_the_gap`
  and `under_the_hood`. That reversed the 2026-09-18 retirement of under.the.hood,
  which had never had a row in `venture_formats` at all. Anything in this repo
  or elsewhere still saying two is stale, including a line that stood here
  earlier on 2026-09-19.
- **Any format mandate written into a file in this repo.** There are none, and
  there should be none. `venture_formats.mandate` in Mindmaker OS holds both in
  full prose and a copy drifts while the table does not.
