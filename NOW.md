---
kill_list_scope: canon
repo: krishanraja/makeyourmindup
product: makeyourmindup
as_of: 2026-12-27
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
arts, music, entertainment, media and sports industries (Krish, 26 Nov 2026).
content-engine now writes for "business leaders broadly" (Krish, 4 Dec 2026, in
its `config/beat.json`). The two differ, and only Krish settles which one holds.

The channel's first job is top of funnel for mind/make, and the funnel is
indirect. Purpose ranked funnel first while success ranked direct conversion
fifth, which reads as reputation converting on its own timeline. Nobody
optimises this channel for click-through. Its second job is public proof that
the operator opens the machine rather than talking about it. Its third is its
own revenue through paid subscriptions.

## Where it is right now (as of 2026-12-27)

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
offline until mm-ctrl hosts it; mm-ctrl has since been retired, see below). `apps/cover/README.md` says how it deploys and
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

- Sign-ups sent to Substack from our own server do not reach the list. A second address, sent once on 27 December 2026 to the route Substack's own page uses, is not on it either, and Krish saw no new subscribers. The live Subscribe buttons open Substack's own page and are not affected. (2026-12-27)
- A link called The numbers now stands at the foot of every page of the site that has a foot, on phones and on computers, so a reader can reach the measured numbers from anywhere. It was approved on 27 December 2026. It touches three small places that belong to the redesign session: the shared link row, the members and legal footer, and the foot of the phone front page. (2026-12-27)
- The site now has a page called The numbers, at /numbers, and one page for each of eight measured numbers, such as how media job adverts have changed and how many US businesses use AI. Each says the answer in one sentence, names its source, says what it leaves out, and has a chart a reader can slide along. The figures come from the AI observatory through content-engine, which checks for newer ones every day. The industry pages show the numbers that belong to them, the OpenAI and Anthropic pages show how often their code is fetched, and the companies page links to them all. A link at the foot of every page waits for Krish, because that part of the site belongs to the redesign session. Krish asked for the numbers on 27 December 2026. (2026-12-27)
- Every way to subscribe on the site now goes to Substack's own page, because the site's own form told readers they had joined when Substack had not added them. The site takes no email address and counts no sign-ups. (2026-12-27)
- A reader can answer a story's question in one line, built and switched off. The line stays in their own browser. When a later story asks something close, their line comes back under it, or waits for them on /your-answers, and they say whether it is still true or they have changed their mind. One page, /your-answers, holds everything they have answered, a map of the companies in those stories, and the Brain Food box. Nothing is live: no Brain Food email has ever been sent, and the boxes appear only while one has gone out in the last seven days. (2026-12-27)
- The company pages are live, and a fault in how they read past editions is repaired. Each refresh asked the news feed for every past edition again; now each is asked for once a week. If the feed is down, the sitemap, the industry pages and llms.txt keep their companies, where the first version dropped them. No reader sees any difference. (2026-12-27)
- The site now shows who keeps coming up in the news. A company that three or more stories name gets a page with all of those stories, who else is in each one, the question each one left open, a map from one company to the next, and a box to join Brain Food. Eleven companies had one on 27 December 2026, the day Krish said the pages could go live. (2026-12-26)
- The whole of makeyourmindup.ai now wears the look Krish approved from pictures on 25 December 2026, called the News Bill: sheets of flat yellow, coral, lilac and mint, headlines that fill the width of the page, and one plain text face. It covers the home page on desks and phones, every page beside it, the sign-up pages, the opening animation and the share pictures, in light and dark. The front page keeps the email box that went live earlier the same day, drawn in the new look and whole on the first screen. It is on the branch claude/venture-look and is not live until that branch merges. (2026-12-26)

## What changed recently

- 2026-12-27 the quality manual's sign-up part says what was tested and rules out sending from the server.
- 2026-12-27 The first screen, the sheet, the closing block, the company pages, a reader's own answers page and `/subscribe` show one Subscribe button that opens Substack with the campaign tags kept. The privacy page says so. The old form's code is in git, before this change.
- 2026-12-27 The privacy page says that answers stay in the browser and that we count answers kept, never what they say. Set its date to the day this goes live. The terms page keeps its own date. The three files under the edition's own components each gain one line, below the first screen, so the Instagram link test is not affected.
- 2026-12-26 New pages at /companies and /companies/<name>, linked from the six industry pages, the sitemap, llms.txt and the Markdown copies. They use only what each edition already carried and the site dropped the next morning. The only change to a page readers have today is one short list of names on an industry page. A sign-up there is counted under `company`. The home page is not touched, so the Instagram link test is not affected.

## What is next and what is waiting on Krish

- Next (2026-12-27): the session "Makeyourmindup.ai site overhaul" builds Substack's embedded form into the site, at Krish's direction, and shows it to Krish before it goes live. That form works: a fresh address entered there got Substack's welcome email at 14:33 UTC on 27 December 2026.
- Then (step PS2, the page route has been on main since 26 December 2026): Growth's answer job brings Krish one drafted answer to a question he approved; once he approves its words, a session adds it to apps/cover/content/answers.json.
- Then recount subscribers (the 20 December Next, still open): Krish, or a session in their signed-in browser, reads the total on the Substack dashboard. Proof: a new dated reading on the North Star line above.

Waiting on Krish, none of which a tool should answer. Each says what closes it:

- **Change Substack's byline, author, copyright, footer, sender and second
  admin settings.** The cover is already redeployed and names nobody. Closes
  when the title of `home.makeyourmindup.ai` no longer names them (it did on
  2026-12-21).
- **Finish the Substack settings checklist**,
  `apps/cover/substack-kit/SETTINGS.md`; Substack has no API. The description
  and About page already carry the new words (read live 2026-12-21). The welcome
  emails and plan benefits are unverified. Closes when every row has a dated
  read-back.
- **Name the Cannes funnel's home, or close the move.** The mm-ctrl app it was
  going to was retired on 16 November; CTRL is now the `ctrl` repository.
  `parked/cannes-2026/PARKED.md` holds the facts. It has been offline since
  2026-09-25, when the cover took the domain; its last deployment is the cover's
  rollback (`apps/cover/README.md`). Closes when Krish names the home or says it
  stays parked.
- **Rotate the credentials** shared in chat on 2026-09-19 plus the five the VPS
  audit named. No code change substitutes for it. Closes when each is replaced
  at its provider and the old one is refused.
- **Whether the dry runs still have a job.** They gated the machine's
  template; the machine is superseded. They could still calibrate the panel
  against his picks, or be retired. follow.the.money and mind.the.gap are
  unpicked. Closes with a one-line ruling: keep or retire.
- **The story shape collision.** One name is left, `The Artifact`: a retired
  publication format and a live story shape in content-engine's `_formats.ts`.
  Listed in `project-documentation/02_REPO_BRIEF.md`; closes with a ruling there.
- North Star check (2026-12-27): holds.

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
