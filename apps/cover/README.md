---
kill_list_scope: canon
---
# The Edition

The front page at makeyourmindup.ai is a calm daily Edition (approved by Krish, 1 Dec 2026). It opens with up to three stories, each with its why-line and, when content-engine supplies one, a question. A dated piece from the publication can appear beside the news. Readers can prioritise an industry without losing access to the full Edition. All stories opens the reading view and returns the reader to their place. The Creative 24 board lives at `/creative-24`.

On a phone (up to 760px) the same Edition uses picture cards and rows with thumbnails (`components/edition/CardsEdition.tsx` and `cards.css`, approved by Krish, 1 Dec 2026). A shared story link opens its card. Next story moves through the issue. The industry menu shows pictures and counts. The fixed Brain Food control opens the subscription form.

On the first homepage visit of the day, ink rises inside the square mark and the sheet lifts (`components/Splash.tsx`). Direct story and subscription links, reduced motion, disabled scripts and repeat visits skip the intro. Use `/?splash` to test the animation under automation with motion enabled.

The Brain Food sheet and the desktop form at the end of the Edition share a single request. An unfinished email stays in this tab’s page memory until the reader clears it, Substack accepts the request or the page is discarded. A refusal keeps the address editable and an uncertain result asks the reader to check their inbox. The fallback opens Substack without the address in a URL.

Instagram’s profile link, `/go/subscribe?from=ig&src=bio`, now serves the form in its first response on www. A reader can also open [the direct form](https://www.makeyourmindup.ai/subscribe). Both work without JavaScript, cookies or the news feed. If the address bar still shows `l.instagram.com`, the browser may still be waiting for Instagram. Opening the direct form in a browser skips that step.

## Run locally

Use Node 20 or later. Run these commands from `apps/cover`.

```sh
npm ci
npm run verify
npm test
npm start
```

The production server listens on port 3100. For development, use `npm run dev`. Set `CHROME_PATH` to an installed Chromium executable before running `npm run audit` and `npm run shots`, and `PLAYWRIGHT_CHROMIUM` before `npm run check-subscribe-journey` if it is not at `/usr/bin/chromium`. The first two accept a local URL as their first argument. The screenshot script takes an optional output directory and defaults to `.shots/`. For a Chromium instance already running for this review, set `CHROME_CDP_URL` to its local debugging address.

## Where the page comes from

| Path | Purpose |
| --- | --- |
| `lib/hub.ts` | Fetches and checks one version 1 snapshot from `HUB_URL`, defaulting to `https://content-engine-flame-nu.vercel.app/api/hub/today`. The loader flags its dated fallback as a fixture. Public pages show an unavailable state when they have no published data. |
| `content/edition-snapshot.json` | Dated 26 November 2026. The 15 source-linked stories, six rooms, price histories and three pieces come from the approved mock. Each original source in this fixture counts as one outlet. Month-only story dates retain the precision supplied by the source. |
| `content/edition-notes.json` | The mock's editorial choices, attributed portraits, treatments and sourced answers for this fixture. Live editions use their own items. |
| `lib/edition.ts` | Chooses the sector lead and order, reserves images and assigns treatments. Its question matching serves only Ask, which is unmounted. |
| `lib/rss.ts` | Reads Substack's archive and feed, joins video and series metadata by article URL and selects the latest three pieces. A failed loader uses pieces supplied with the published snapshot. |
| `components/edition/` | The calm front page (`Edition.tsx`, `calm.css`), the phone edition (`CardsEdition.tsx`), the Brain Food subscribe sheet and form (`Subscribe.tsx`), the full feed and the `/creative-24` share table. Ask, Listen and the desks' markets (`Markets.tsx`, off the industry pages since 3 December 2026) stay unmounted. |
| `public/hub/`, `app/fonts/` | Stills, credited Commons portraits, the wordmark and the self-hosted fonts served by next/font. |
| `components/Splash.tsx`, `lib/square-mark.ts` | The first-visit splash and the v5 square mark it fills. |
| `app/api/subscribe/`, `lib/free-signup.ts` | The Edition’s JSON route and the shared acceptance check for Substack’s free form. |
| `app/go/[target]/`, `app/subscribe/`, `lib/signup-html.ts` | Validated Instagram arrivals and a native form. A successful POST redirects to inbox instructions so a refresh cannot send it again. |
| `app/members/`, `members-files/` | The existing members gate and protected files. Files stay outside public. |

The page revalidates every 900 seconds. The Edition posts JSON and the direct form posts URL-encoded data to the same origin. The server passes the email and a public landing URL with validated campaign tags to Substack. An explicit welcome redirect from that publication counts as one accepted request. Delivery and confirmation require separate evidence. No callback, redirect or link carries an email. Brain Food copy checks the archive before it names Saturday. The publisher's structured data identifies the organisation. Legal pages, robots, sitemap and llms.txt retain their own routes.

## Finding and citing an edition

The archive at `/editions` reads the hub's `?archive=1` list. The six desks link stories from the latest 14 published editions to `/edition/YYYY-MM-DD#story-id`. A dated page accepts only a validated snapshot for that date. Today's data refreshes after 15 minutes and historical data after an hour. The Creative 24 methodology and constituents live at `/creative-24`.

The Edition has its own RSS feed at `/edition/feed.xml`. The Substack feed continues to carry the publication's longer pieces. Crawlers can follow `/sitemap.xml`, `/news-sitemap.xml`, `/llms.txt` and `/llms-full.txt`. News entries use the issue's original publication day, which remains stable when prices are refreshed.

## Answer pieces

An answer piece is one page at `/answers/<slug>` that answers one reader's question in its first lines, from a piece already published. Growth drafts it (`jobs/answer.md` in growth-makeyourmindup) and Krish approves the exact words. With no approved piece there is no page and nothing changes on the site.

1. **Add it.** Put the approved piece in `content/answers.json`, in a pull request with the `keep` label. The fields are the `Answer` type in `lib/answers.ts`. Copy the question word for word from the win kit, with its `query_id`. The build stops on a missing approval day, an answer over 60 words, a repeated question or a source that is not a published piece. The kill list reads the words, and the layout audit reads the page.
2. **Name the target.** Before the page is live, Growth tells answers-engine which address is meant to win the question (`targets`). Its engine has the code for this (`engine/ai_answers.py`, read on 26 December 2026).
3. **Ship it.** Krish's merge puts the page live, with its Markdown copy, and lists it in the sitemap and `llms.txt`.
4. **Check it.** `npm run check-answer -- <slug> --live-at <date and time>` reads the live page as a stranger would and holds it to answers-engine's `docs/VENTURE-CONTRACT.md`: it answers 200 at its own address, crawlers are allowed, and it carries the approved question and answer. The date and time is when Vercel says the deployment went live, never a guess.
5. **Declare it.** The command prints the entry for Growth's `config/ai-answer-questions.json`. Growth declares it; this repository sends nothing.

A reader who presses Brain Food on an answer page is counted as `from=mym`, `src=answers`.

## Daily IndexNow notification

Configure the same `INDEXNOW_SECRET` in the cover and the edition cron's secret store. Once the morning snapshot has been published successfully, the cron should make this request from its server:

```sh
curl --fail-with-body --request POST \
  --header "Authorization: Bearer ${INDEXNOW_SECRET}" \
  https://www.makeyourmindup.ai/api/indexnow
```

The route checks today's snapshot directly before submitting the edition, homepage and six desk URLs. A 401 means the bearer credential is missing or incorrect. Retry a 503 after the dated snapshot becomes available. A successful response records receipt by IndexNow. The root verification file contains the public key configured in `lib/content.ts`.

## Checks

`npm run check-reader` builds the site on a frozen edition and runs the sign-up check and the layout audit, both described below, in a browser. The `reader` job in `.github/workflows/check.yml` runs it on every pull request, so either one failing turns Check red. The edition is `content/edition-snapshot.json` re-dated to today, with the longest questions, quotes, week cards and Big tech headlines the site accepts, and the site is refused every address outside the computer, so the day's news cannot change the result. It needs `CHROME_PATH`, or the browser from `npx playwright-core install chromium`.

With a local server running, use `npm run check-subscribe-journey -- http://127.0.0.1:3100`. The browser sends a synthetic address to a mock and blocks other writes. The check dismisses a refusal, resumes the hidden draft, presses Enter twice and checks that focus returns and only one retry reached the mock. It also opens the Instagram and direct forms on a phone with scripts off and checks that refreshing the inbox page sends no second POST. It cannot establish delivery.

The publication's kill list checks the existing copy and the Edition's fixture and interface text. Its number warnings still need editorial judgement. Tests cover the members gate, catalogue, snapshot validation, fallback, every sector cut, attribution, image reuse and cited retrieval.

The layout audit checks 320, 360, 390, 412 and 1280 pixel widths at 100% and 130% text. It exercises every industry cut, the subscribe sheet, the full feed, the splash and its skip, the page without scripts and every public HTML route added for discovery. To see how it does on the day's own news, run it against the published site or a local server. The horizontal sector selector and feed filter bar scroll within their own bounds.

To save full-page fixture screenshots of the homepage, dated edition, six desks, index and archive at 390 and 1280 pixels, run `npm run shots -- http://localhost:3100 ../../.review/screenshots --discovery`.

The Vercel project's root directory is `apps/cover`. The project's existing production and preview deployment settings apply.

## Where a sign-up is counted from

A sign-up is counted only when Substack accepts it, as one number by day, `from` and `src`, with no address.

- A reader who arrived with a `from` or `src` tag is counted under those tags exactly, whichever form they used. This is how a post or a profile link is credited, and Growth's `specs/subscribe-route.json` depends on it.
- A reader with neither tag is counted as `from=mym` and the form they used: `site-first` (the email box on the first screen of the front page), `site-sheet` (the Brain Food sheet), `site-end` (the form in the page at the end of the Edition) or `site-form` (the plain form at `/subscribe`). Before this rule they were all `src=none`.
- A visit does not know which form will be used, so an untagged visit stays `src=none`. The first-screen box used with scripts off goes to `/subscribe`, so it counts as `site-form`. Compare untagged sign-ups with visits by `from`, never by `src`.

The names are `SURFACES` in `lib/attribution.ts`. `npm run tally` prints them under "By src".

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
