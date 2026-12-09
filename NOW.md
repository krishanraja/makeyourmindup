---
kill_list_scope: canon
repo: krishanraja/makeyourmindup
product: makeyourmindup
as_of: 2026-12-08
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

## Where it is right now (as of 2026-12-08)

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

- Built and committed on a branch, not merged, deployed or live: Brain Food's words on the site have one home, content/site.json brainFood, read by Edition, CardsEdition, Subscribe, Glance and SectionPage; the Brain Food sheet, the phone sheet and the end of the edition carry "Members get the working files behind our pieces." to /go/upgrade?from=mym&src=members (counted as go:upgrade), with no price; the members page hint and wrong-code line no longer send a reader round in a circle, and a non-member gets "Not a paid member yet? See the paid plans." through /go; PAID.md puts the members code into the paid welcome email as [MEMBERS CODE] and labels each plan benefit line by the plans it is true for; apps/cover/substack-kit/SETTINGS.md is the numbered Substack checklist with a read-back column; tests/paid-promise.test.ts holds PAID.md, members.json, site.json and the media kit to the same promise with no price; "three pieces a week" is a retired line. Waits on Krish, with the exact words in SETTINGS.md: (1) rows 1 to 10 in Substack (section defaults on, section descriptions, the paid and founding welcome emails with the members code typed in from Vercel, the plan benefits, the expired 25% buttons, the subscribe line on the 19 Oct to 13 Nov posts, the gift message, the one-cadence read), each read back with a date; (2) his ruling on the audio editions and the monthly live session, with its Ruling line, before the pending copy in row 11 replaces anything; (3) whether the release email to existing paid readers goes out. (2026-12-08)
- Substack reading of 8 Dec 2026 (dashboard, 90 days), the baseline every later bar is set against: 497 subscribers (522 before, net -25, so about -2 a week), 6 paid, 33 new in 90 days, a click rate of 0.15% of delivered, and from makeyourmindup.ai 37 views and 2 sign-ups. Until the site counter has run 7 days these are the only numbers; its first week of visits becomes the denominator for every later bar, set as a rate per visit or per 100 opens. (2026-12-08)
- Built and committed on a branch, not merged, deployed or live: one "Brain Food sent" rule (apps/cover/lib/sending.ts: the newest 50 archive posts, titles starting "Brain Food: ", sending while the newest is 7 days old or less, an unreadable or empty archive unknown); /.well-known/publication.json serves it live every 15 minutes for Mindmake and CTRL; npm run check-sending prints it; the brain-food-sent job in Check (the workflow the stray guard merges on) turns a pull request red while Brain Food is not sending, only when it changes a named feature file (Save, Saved, saves, handoff, /q, the desk feeds, Reading.tsx) or mounts Ask or Listen, with no bypass. Build 1 and honest-copy diffs pass. Today the value reads not sending: no post titled "Brain Food: " has gone out. (2026-12-08)
- Built and committed on a branch, not merged, deployed or live: CI now runs the cover's lint, tests and build on every pull request (a seeded broken test fails it locally); a counts-only site counter (apps/cover/lib/tally.ts) with a page beacon on the revalidating pages, a day token that accepts today and yesterday, crawlers dropped and an increment-only database function as its one write; one exit for new calls to action, /go/<target>?from=&src= (upgrade and subscribe open, ctrl-start answers 404 until Build 7); /api/subscribe counts a sign-up only when Substack accepts it; a Vercel cron writes a daily beat (/api/beat, behind CRON_SECRET) so a quiet day is not read as a missing one; npm run tally -- --days 7 reads counts by from and src with a key for the read-only role mym_site_reader and flags days with no beat and suspect days. The counter is off until its table exists in the fleet database (Control Center's migration 20261231242000) and its settings are in Vercel. (2026-12-08)
- The first live "What people are saying" quotes were four Korean comments, one piece quoted the same person twice, and one story's source was named in Korean. The site now shows only quotes in Latin script, one a person, and shows an outlet named in another script as its web address; content-engine stops all three at the source from the next hub run. (2026-12-04)
- The last of the three story cards had two buttons labelled Close, and the dark one opened the Brain Food sign-up (Krish, 2026-12-04: "this card has two close buttons"). The dark one now reads "Brain Food" and still opens the weekly sign-up; the light one closes the card. (2026-12-04)
- The story card is rebuilt around the picture and the people. Our own piece's Substack cover now shows whole at its own shape (1200 by 630) on the desktop card, the phone sheet and the phone list, never cropped like a photograph, and on the list the story's number moves off the cover's words onto the text. A new "What people are saying" panel (`components/edition/Voices.tsx`) shows public comments word for word in the body face with real quotation marks, one at a time, credited and linked to the source: under the picture on desktop, so each column has one job; last on the phone sheet and on narrow screens. It is inert until the edition sends at least two quotes (`voices` on a news story, `piece_voices` keyed like `piece_questions` for our own pieces); nothing on the site fetches or writes one. (2026-12-03)
- The dated Edition page fills our own piece's summary and cover from its Substack post (`withPosts` in `apps/cover/lib/rss.ts`), because content-engine's hub sends pieces with no summary or cover and the card showed a headline and a question over a stock photo. With summaries present the piece picker now matches the homepage's pick (on 3 December the Reiki piece, not the Meta one). (2026-12-03)
- The canon records Ruling 6 (3 Dec 2026): the book ghostwriter writes is the one ruled exception to the no-name rule and carries its author's byline in its own section of makeyourmindup.ai, apart from the editorial, which is unchanged (media kit, Voice and the kill list). ghostwriter is in the repo brief and AGENTS.md as the writer content-engine's Scripts step calls once one of its scripts passes every content-engine gate and is approved. Nothing was built and no open decision was closed. (2026-12-03)
- The one-line mark (MAKE YOUR MIND/UP with the icon as the O) replaces the horizontal lockup on the site header and footer, the share cards, the email signature strip, the brand kit and its Channel art (the Substack wide logo, the email banner and the share card); every logo in the kit now has a dark and a light version. (2026-12-03)

## What changed recently

- 2026-12-08 the members page said the code was in the paid welcome email, the email told readers to reply for it, and the site had no way to the paid plans; now both say the same thing and the site points at the plans once.
- 2026-12-08 three doors read three different send checks; now there is one value and a gate that keeps feature builds behind the Saturday send.
- 2026-12-08 the cover's tests never ran in CI, and the site's own sign-ups and clicks were counted nowhere that lasts.
- 2026-12-01 Brain Food: Weekly Digest, the chomping icon and pull to refresh (2026-12-01).

## What is next and what is waiting on Krish


- Next (2026-12-08): Krish works through SETTINGS.md rows 1 to 10 in Substack and fills in each read-back.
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
- North Star check (2026-12-08): holds.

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
