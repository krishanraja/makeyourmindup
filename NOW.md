---
kill_list_scope: canon
repo: krishanraja/makeyourmindup
product: makeyourmindup
as_of: 2026-12-21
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

## Where it is right now (as of 2026-12-21)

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

- The cover runs Next 15.5.31 and sharp 0.35.6, and npm audit finds nothing (the version before carried a critical advisory). A new subscriber is promised Saturday only while Brain Food is sending; until then the page says we will email them when the next one goes out. The privacy page names the one cookie the members page sets, the terms describe the site as it is now, and the sitemap takes both dates from the page itself. The Check workflow now runs the canon kill list and the taste backstop tests. (2026-12-21)
- **No Brain Food has ever been sent.** `/.well-known/publication.json`, read live today, says `last_brain_food_sent: null, sending: false`; the newest Substack post is from 13 November, and the 12 December first send that was planned was missed, as was 19 December. The daily Edition is live. The subscriber reading above is 19 days old. (2026-12-21)
- The local cover subscription check exercises a refusal then success with synthetic input and a mocked endpoint on desktop and mobile. It can run with npm run check-subscribe-journey from apps/cover against a local cover server on port 3100. (2026-12-20)
- The subscribe exit carries a single validated post tag to the form, Substack request and fallback. Clicks and accepted sign-ups keep the same anonymous channel and surface. (2026-12-17)
- The daily edition shows content-engine's Big tech moves lane (BigMoves.tsx, bigMoves in lib/hub.ts) under the week's cards on phone and desktop, whole edition only: each card is the source's own headline, who published it and the day, linked to the company's own page, nothing a model wrote. An edition with no lane shows nothing. (2026-12-17)
- every page in the cover's sitemap now has a Markdown copy at its own path with .md on the end (/index.md for the home page), made mechanically from the HTML readers get, linked from each page as its text/markdown alternate and listed in llms.txt beside its HTML address; a Next middleware counts AI crawler visits (host, path and slug only) to Control Center once AEO_CRAWLER_TOKEN is set on the cover's Vercel project. (2026-12-15)
- makeyourmindup.ai/go/subscribe and /?subscribe now open Brain Food on a wide screen. Before, they opened the phone's panel on every screen; above 760px that panel is hidden, so a desktop reader saw no form and the page was pinned under an invisible card (reproduced live in Chromium on 9 Dec at 1440x900 and 1280x800, with and without the splash). A wider screen now opens the Subscribe sheet; a phone opens its panel as before. Same lines as the fix inside PR #110, which merges over them cleanly. (2026-12-09)

## What changed recently

- 2026-12-21 a sweep on 21 December found the site promising every sign-up an email on Saturday that has never been sent, and a privacy page that said no cookies.
- 2026-12-15 answer engines can read each page in the same words readers see, and crawler visits become a count, so whether the AI assistants read makeyourmindup can be measured rather than guessed.
- 2026-12-08 the members page said the code was in the paid welcome email, the email told readers to reply for it, and the site had no way to the paid plans; now both say the same thing and the site points at the plans once.
- 2026-12-08 three doors read three different send checks; now there is one value and a gate that keeps feature builds behind the Saturday send.

## What is next and what is waiting on Krish

- Next (2026-12-21): Send the first Brain Food on Saturday 26 December. Krish approves this week's piece on Control Centre's Content tab, so it is live by Friday 25 December (content-engine files no edition without a live piece), then approves the Brain Food card once `python3 growth.py run edition readiness` in growth-makeyourmindup answers 4 of 4. Proof: `/.well-known/publication.json` reads `"sending": true`.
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
- North Star check (2026-12-21): recalibration proposed. The number has no weekly ladder: the first reading was taken on 2 December and the ladder was never drawn from it, so no week can be judged.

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
