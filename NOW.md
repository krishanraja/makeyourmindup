---
kill_list_scope: canon
repo: krishanraja/makeyourmindup
product: makeyourmindup
as_of: 2026-12-28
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

## Where it is right now (as of 2026-12-28)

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

- The brand kit and its Claude design system now carry the look that is live. The kit holds the marks, the two typefaces, the colours, a web page to start from, a ten-page brand book, the seven live Substack pictures and 40 of the 51 live covers. The older look stays only where it is still live, and says so. A reader who did not make it checked it, and the rights list, two rules and the small links were corrected after that. (2026-12-28)
- The Substack at home.makeyourmindup.ai has had its new look since 28 December 2026: 51 post covers, a yellow masthead, Anton headlines, the welcome picture, the email banner and three section pictures. The owner's Cowork session made the changes. The live pages were read the same day and match the plan, and the sign-up box on the main site still works. The cover of the next new post comes from content-engine, whose new look waits in its pull request 1228. (2026-12-28)
- The morning check of the site's links now turns red after one missed Edition. Before, it accepted one up to four days old. The Edition comes out every day, weekends and Christmas Day included, so from nine in the morning in London today's must be there. An answer that is empty, unreadable, undated or dated in the future now fails with a sentence that says which. Looking back, content-engine has no Edition for 4 December and none for 12 December, before this check existed. This moved no subscribers. (2026-12-28)
- Everything this repository owes to the way from the news to a reader's own Brain is live: pages for companies and pieces, the measured numbers, saves a reader can keep, the page of saves, Save links that Brain Food can carry, and Substack's own sign-up box. On 28 December 2026 every live address in that chain answered. The Brain itself is in CTRL, which still takes only people it has invited, so the site offers no Brain. No Brain Food email had been sent when Substack's archive was read that day. The quality manual now says all of this. (2026-12-28)
- Substack's own email box is built into every place on makeyourmindup.ai that says Subscribe, and Krish said yes to switching it on (27 December 2026). A press opens Substack's form in the same place, the reader types their address once, and Substack signs them up and says so itself; the site never sees the address and counts nothing as a sign-up. Nothing of Substack's form loads before a press, because it weighs 1.6 megabytes and brings Google Analytics. Checked at phone and computer sizes with Substack's live form and invented answers, sending nothing. Not checked: a real iPhone, Safari or Instagram's own browser. If Substack's colours or its form change, `npm run check-signup-box` in `apps/cover` says whether the strip still fits. (2026-12-27)
- The site now shows its news in pictures: who the AI headlines name, what AI tools cost with a bill that adds itself up, how the shares of 24 creative companies moved, and a photograph or a company's own logo on every story. Every picture updates itself. A reader can save a story, a piece, a company or a number, a Save link in Brain Food lands with the save already made, and the page of saves offers a Brain of the reader's own on the day the Brain starts taking readers. A check walks the live addresses every morning and turns red at the first gap. The folder for the new look of the Substack pages is in apps/cover/substack-kit/look. (2026-12-27)
- The site's own sign-up form is replaced. From 27 December 2026, 13:17 UTC, every Subscribe button opens Substack's own page, on Krish's yes. Pressed through on the live site at a phone and a computer size, signed out, without subscribing. (2026-12-27)

## What changed recently

- 2026-12-27 `components/SubstackBox.tsx` and `substack-box.css` (new), `components/edition/Subscribe.tsx`, `components/companies/JoinBox.tsx`, the privacy page's words on the subscribe box, the two sign-up walks, `scripts/check-signup-box.mjs` (new) and the daily Connections workflow.
- 2026-12-27 the rule that the publication never names the product now has one narrow exception, the page of saves and the privacy page, held by the kill list.
- 2026-12-27 NOW.md says why. Every `signup` count before that time is a request sent, never a subscriber; after it the site counts none, so a zero means not measured. Krish, the same day: "i dont want a user to enter their email twice for no reason". Any form that returns must take the address once.

## What is next and what is waiting on Krish

- Next (2026-12-28): Have a reader who did not make the kit build one page and one cover from it, and fix what stops them.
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
- North Star check (2026-12-28): holds.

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
