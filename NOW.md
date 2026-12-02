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

<!-- north-star-state {"week_of": "2026-11-30", "week_target": null, "current": 497, "current_as_of": "2026-12-02", "current_source": "the Substack dashboard (its default date range), read in Krish's own signed-in browser by his Cowork session on 2 Dec 2026: 497 subscribers, 6 paid and about 491 free", "urgency": 4, "urgency_reason": "first reading taken on 2 Dec 2026 (497, the same as on 16 Nov); the weekly ladder is not drawn from it yet, so there is no target to judge it against"} --> **North Star number: U4, far behind.** Publication subscribers: 497 on 2 Dec 2026 (6 paid), read from the Substack dashboard, flat since 16 Nov through three silent weeks; this is week one, and the front-loaded weekly ladder to 50,000 by 27 December 2027 is drawn from it next. A bold swing every day; work that does not move the number waits.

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

- the first North Star reading is in NOW.md: 497 subscribers on 2 Dec 2026, 6 paid, read from the Substack dashboard, the same as on 16 Nov; the Substack kit's About page, free welcome, paid and founding welcomes and benefit lists are the plain versions approved that day (no series names, no knowing quips, no names, no prices, no members code in the email), and a Cowork session applies them in Substack. (2026-12-02)
- the site's tests all pass (45 of 45): the Substack kit test now reads the kit's approved line, "One email every Saturday"; the avatar sprite and its data, unused since the staff box went, are deleted. (2026-12-02)
- content/site.json holds only the copy the site shows (meta, footer, legal, the 404 page and accessibility labels); the old cover's strap, splash, marquee, contents, subchannels, newsstand, platforms, staff box and panel copy is deleted, with the unused StaffBox and PanelSheet components and their types. (2026-12-02)
- the site's own copy says what things are in plain words, with no knowing quips: "Today's three stories" on the phone, "Choose your industry" for the industry picker, "A question to think about" on story cards, "That's all of today's stories" at the end, "Page not found" on the 404 page, "Home" for the old "The cover" links, and plainer notes, screen-reader labels and members copy. The approved canon lines on /why are unchanged; old copy in content/site.json that no page renders was left alone. (2026-12-02)
- the phone layout's headings are Fraunces bold at its display size, sentence case, like desktop: the date card, the feed's section headings (Today, in three; More stories; More pieces), the Brain Food heading, and the section pages' headings (/music and the other rooms, /editions, /creative-24). The menu's labels and the manifesto's section labels stay small capitals. (2026-12-02)
- the front page's "Today's three stories" heading is set in Fraunces bold, sentence case, like the opener headline, so the desktop front page uses Anton only in the wordmark. (2026-12-02)
- the desktop opener headline and the manifesto heading are set in Fraunces bold at its display size, sentence case (option B of the six mocked headline fonts), wrapping with "the work?" kept together; Anton stays on covers, video and the front page's section heading. On short laptop screens the grown cards no longer cover the industry picker, and their titles read over bright or lettered pictures. The layout audit checks the picker stays clear. (2026-12-02)
- the opener's three stacked cards start their words at one inset and keep them inside the card on short laptop screens (three-line headlines across a wider measure, the question shown once there is room), and the layout audit now fails if a card's words run past it. The manifesto page lines its wordmark up with the heading, sets the heading in Fraunces in sentence case and runs the text beside it on a wide screen. Six headline font options from the brand kit are mocked, waiting on a pick. (2026-12-02)
- one of the publication's own pieces now sits among the three stories every day, laid out like the news stories with no badge: a piece from the last three days goes first, otherwise the best piece for today's industries goes second, otherwise the pieces rotate by day. Its label is its industry and its link reads "Read the piece on Substack". Piece questions written by content-engine (#1078) replace the Substack subtitle with a question in the same tone as the news, from the 3 Dec edition; until then the piece card shows its title only. (2026-12-02)

## What changed recently

- 2026-12-01 Brain Food: Weekly Digest, the chomping icon and pull to refresh (2026-12-01).

## What is next and what is waiting on Krish


- Next (2026-12-02): draw the front-loaded weekly ladder to 50,000 from the 497 reading.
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
