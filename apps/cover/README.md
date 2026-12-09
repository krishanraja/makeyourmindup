---
kill_list_scope: canon
---
# The Edition

The front page at makeyourmindup.ai is a calm daily edition (approved by Krish, 1 Dec 2026): today in three stories, each with its why-line and, when content-engine supplies one, a question to sit with and the curation lenses it cleared (an idea, another angle, a question). Readers choose their industry from one control. Everything else today opens a full-page reading view and returns the reader to their place. The Creative 24 board lives at `/creative-24`.

On a phone (up to 760px) the same edition is the card edition (`components/edition/CardsEdition.tsx`, `cards.css`; approved by Krish, 1 Dec 2026): a fixed bar with a title that folds into it, one sheet holding today's three as picture cards and every other story as a row with its thumbnail (a story with no picture shows its source as type), a card per story that slides up with Next story, a menu of the industries with their pictures and counts, a Brain Food button, and a pull-down that splits the mark open. Above 760px the calm layout below shows instead.

On a reader's first visit of the day the splash plays: ink rises inside the square mark and "Brain Food, for visionaries and creatives" soaks in beneath it, then the sheet lifts (`components/Splash.tsx`). It is hidden without scripts, under automation and for repeat visitors that day; `/?splash` forces it.

Subscribe is one step from every screen: the header button opens the Brain Food sheet and the end of the edition carries the same form. Both post to `/api/subscribe`, which sends the email to the Substack free sign-up and, if Substack refuses, falls back to Substack's own subscribe page with the email prefilled.

## Run locally

Use Node 20 or later. Run these commands from `apps/cover`.

```sh
npm ci
npm run verify
npm test
npm start
```

The production server listens on port 3100. For development, use `npm run dev`. Set `CHROME_PATH` to an installed Chromium executable before running `npm run audit` and `npm run shots`. Both scripts accept a local URL as their first argument. The screenshot script takes an optional output directory and defaults to `.shots/`. For a Chromium instance already running for this review, set `CHROME_CDP_URL` to its local debugging address.

## Where the page comes from

| Path | Purpose |
| --- | --- |
| `lib/hub.ts` | Fetches and checks one version 1 snapshot from `HUB_URL`, defaulting to `https://content-engine-flame-nu.vercel.app/api/hub/today`. The loader flags its dated fallback as a fixture. Public pages show an unavailable state when they have no published data. |
| `content/edition-snapshot.json` | Dated 26 November 2026. The 15 source-linked stories, six rooms, price histories and three pieces come from the approved mock. Each original source in this fixture counts as one outlet. Month-only story dates retain the precision supplied by the source. |
| `content/edition-notes.json` | The mock's editorial choices, attributed portraits, treatments and sourced answers for this fixture. Live editions use their own items. |
| `lib/edition.ts` | Chooses the sector lead and order, reserves images and assigns treatments. Matches reader questions against stories in the selected room. |
| `lib/rss.ts` | Reads Substack's archive and feed, joins video and series metadata by article URL and selects the latest three pieces. A failed loader uses pieces supplied with the published snapshot. |
| `components/edition/` | The calm front page (`Edition.tsx`, `calm.css`), the Brain Food subscribe sheet and form (`Subscribe.tsx`), the full feed, the desks' markets and the Listen control. Listen reads this cut aloud with the browser's speech synthesis when available. |
| `public/hub/`, `app/fonts/` | Stills, credited Commons portraits, the wordmark and the self-hosted fonts served by next/font. |
| `components/Splash.tsx`, `lib/square-mark.ts` | The first-visit splash and the v5 square mark it fills. |
| `app/api/subscribe/` | One-step Brain Food sign-up through Substack's free sign-up, with the prefilled Substack page as fallback. |
| `app/members/`, `members-files/` | The existing members gate and protected files. Files stay outside public. |

The page revalidates every 900 seconds. The subscribe form sends only the email field with a GET to the publication's Substack. The publisher's structured data identifies the organisation. Legal pages, robots, sitemap and llms.txt retain their own routes.

## Finding and citing an edition

The archive at `/editions` reads the hub's `?archive=1` list. The six desks link stories from the latest 14 published editions to `/edition/YYYY-MM-DD#story-id`. A dated page accepts only a validated snapshot for that date. Today's data refreshes after 15 minutes and historical data after an hour. The Creative 24 methodology and constituents live at `/creative-24`.

The Edition has its own RSS feed at `/edition/feed.xml`. The Substack feed continues to carry the publication's longer pieces. Crawlers can follow `/sitemap.xml`, `/news-sitemap.xml`, `/llms.txt` and `/llms-full.txt`. News entries use the issue's original publication day, which remains stable when prices are refreshed.

## Daily IndexNow notification

Configure the same `INDEXNOW_SECRET` in the cover and the edition cron's secret store. Once the morning snapshot has been published successfully, the cron should make this request from its server:

```sh
curl --fail-with-body --request POST \
  --header "Authorization: Bearer ${INDEXNOW_SECRET}" \
  https://www.makeyourmindup.ai/api/indexnow
```

The route checks today's snapshot directly before submitting the edition, homepage and six desk URLs. A 401 means the bearer credential is missing or incorrect. Retry a 503 after the dated snapshot becomes available. A successful response records receipt by IndexNow. The root verification file contains the public key configured in `lib/content.ts`.

## Checks

The publication's kill list checks the existing copy and the Edition's fixture and interface text. Its number warnings still need editorial judgement. Tests cover the members gate, catalogue, snapshot validation, fallback, every sector cut, attribution, image reuse and cited retrieval.

The layout audit checks 320, 360, 390, 412 and 1280 pixel widths at 100% and 130% text. It exercises every industry cut, the subscribe sheet, the full feed, the splash and its skip, the page without scripts and every public HTML route added for discovery. Run against a published or locally served fixture snapshot. The horizontal sector selector and feed filter bar scroll within their own bounds.

To save full-page fixture screenshots of the homepage, dated edition, six desks, index and archive at 390 and 1280 pixels, run `npm run shots -- http://localhost:3100 ../../.review/screenshots --discovery`.

The Vercel project's root directory is `apps/cover`. The project's existing production and preview deployment settings apply.

## Is Brain Food sending (the send gate and publication.json)

One rule, in `lib/sending.ts`: read Substack's archive (the newest 25 posts, the most it answers), keep the posts titled "Brain Food: ", and
call it sending while the newest is 7 days old or less. An archive that cannot be read, or answers with no posts, is
unknown, never a pass.

- `/.well-known/publication.json` serves it live, refreshed every 15 minutes: `last_brain_food_sent`, `sending`,
  `state`. Mindmake's Read line and CTRL's /start read it and show their Brain Food link only while `sending` is true.
- `npm run check-sending` prints the verdict (exit 0 sending, 1 late or none, 2 unknown). `--file` judges an exported
  archive answer, `--json` prints the publication.json body, `--out` writes it.
- The `brain-food-sent` job in `.github/workflows/check.yml` turns a pull request's Check red while Brain Food is not
  sending, but only when the pull request builds a feature: the files named in `lib/send-gate.ts`, or a new mount of
  Ask or Listen. Any other pull request passes at once. It is in Check, the workflow the stray guard merges on, so a
  held pull request is never merged as green. There is no label or other bypass; the way to green is to send Brain Food.

## Save and the Saved sheet

A Save mark sits on each of today's three cards, the phone's story card, each list row and each weekly card. A save is
kept in the browser's own storage (`lib/saves.ts`, up to 50, newest first) and counted once as `save` by from and src
(`components/TallyBeacon.tsx` `countSave`, src naming the surface: `card`, `phone-card`, `list`, `week`, `bf-link`).
The ids are the shared grammar CTRL admits later: `piece:<catalogue piece_id>` and `story:<YYYY-MM-DD>/<item id>`.

- "Saved 3" beside the Brain Food button opens the Saved sheet (`components/edition/Saved.tsx`), the Subscribe
  sheet's dialog, with Remove and Copy as notes (a plain numbered list with each source, date and address).
- The first save on a device opens the sheet once with the email ask, which says saves stay on the device; its
  sign-up carries src=save, so the counter files it as a save's.
- `/?save=<id>&from=bf` (Brain Food's Save link, content-engine `config/weekly-edition.json` `save_links`, off until
  Krish approves the format change) finds the story through `/api/save`, which reads the last 14 daily editions
  (`recentEditions`) and the catalogue-joined pieces, keeps it and opens the sheet with Undo.
- Save is a feature the send gate holds (`lib/send-gate.ts`).

## The hand-off from the Saved sheet (built dark)

`lib/handoff.ts` (Build 7 of the plan approved on 8 Dec 2026). Off until the Vercel setting `NEXT_PUBLIC_BRAIN_HANDOFF`
is `1`; Next writes it into the build, so switching it takes a redeploy. It is switched on only in the same sitting as
the destination's own flag, and only after Krish amends `brand-kit/README.md` rule 4. While it is off the Saved sheet
draws nothing new, the privacy page is unchanged and `/go/ctrl-start` answers 404 and counts nothing.

- On, the Saved sheet's one primary action opens `/go/ctrl-start?from=mym&src=saved&saves=<ids>&desks=<slugs>`, and
  Copy as notes steps back to an outlined pill. The sheet says how many saves go (`Your newest 12 of 15 ...`).
- `/go/ctrl-start` counts `go:ctrl-start` by from and src, then sends the reader to the destination's `/start` with
  `from=mym` (whichever door shared the link), `src`, the save ids and the desk. Only ids in the save grammar travel,
  each once, at most 12 (`HANDOFF_MAX`), and only known desk slugs; no title, address, email or note ever does.
- Every word is in `content/site.json` `brainHandoff`, in two variants (`buyer`, in force by the 8 Dec buyer ruling,
  and `broad`), plus one privacy sentence the privacy page adds while it is on. None of it names the product, the
  company or a person; `tests/handoff.test.ts` holds that, and runs the kill list over it.
- A story id is `story:<edition date>/<item id>`. The item id is the edition's own slug, written by content-engine's
  hub ledger into `trend_observations.raw.item_id` on the row observed that day, not `trend_observations.id`. The
  destination admits a story by `observed_on` and `raw->>item_id`.
- Like every string in `site.json`, the copy is in the page's script even while it is off; it is never drawn.

## The week's question card (/q)

`makeyourmindup.ai/q` is the one link for every social bio, the video close and the weekly LinkedIn post: the week's
Brain Food question over its three stories (the front page's Three card, drawn compact, each with Save) and the
sign-up, on one phone screen (measured at 390 by 844; at 360 by 780 the button sits just below the fold). Each week
has its own `/q/<date>`, the Saturday Brain Food went out, with its own share image (`lib/share-card.tsx`). Both are
noindex and never in the sitemap (`lib/discovery.ts` `SITEMAP_PAGES`).

- The question is format 2's thread question, read from the Brain Food post on Substack sent in the 7 days up to the
  card's date: the first heading in its body that is a question, else its subject when that is the question
  (`lib/q.ts`). With none, the first of the three stories' own questions stands in, labelled as today's edition's.
- The links are `/q?from=<channel>` and `/q/<date>?from=<channel>`, with the channels in `lib/utm.ts` (`li`, `ig`,
  `fb`, `yt`, `tt`), the one from set the counter shares. An arrival counts `q_open` (in place of `visit`) by from,
  src=q; a Save there counts `save` with src=q; a sign-up there counts `signup` with the reader's from and src=q.
- `npm run tally -- --days 7` prints the card's seven-day test (`lib/tally.ts` `qTest`): pass at 30 or more social
  q_open and 3 or more social sign-ups, kill below 10 q_open or at no sign-up.
- `npm run q-draft -- --date <Saturday>` prints the weekly LinkedIn draft for Krish to post himself: the question,
  one line, and the link in the first comment. It drafts only from a question Brain Food actually asked.
