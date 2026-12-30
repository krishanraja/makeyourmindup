---
kill_list_scope: canon
---
# The Edition

The front page at makeyourmindup.ai is the daily Edition. On a desktop it wears the News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from pictures; the calm page of 1 Dec 2026 is retired there): a run of full-width sheets of flat colour with near-black type. A butter sheet opens with the question every piece answers set across the whole width, the way to subscribe Krish approved for the first screen on 26 December 2026 (the front page only, on a phone too; since 27 December it opens Substack's own box, described below), and the day's stories as ruled rows; each story then takes a sheet of coral, lilac or mint; the week and big tech moves sit on cream; butter closes with Brain Food. Every headline is Anton, broken into lines that each run the full measure by `lib/bill.ts` and drawn by `components/Bill.tsx` as ordinary text, with no script; everything else is Epunda Slab. The shared sheet, button and link styles are in `components/edition/bill.css`, and the tokens in `app/globals.css`. It opens with up to three stories, each with its why-line and, when content-engine supplies one, a question. A dated piece from the publication can appear beside the news. Readers can prioritise an industry without losing access to the full Edition. All stories opens the reading view and returns the reader to their place. The Creative 24 board lives at `/creative-24`.

On a phone the front page becomes a magazine after the site has loaded. Swipe from right to left to turn the page. Reverse the gesture to go back. The arrows, keyboard and cover pictures work too. Contents opens the next set of stories, the list, the archive or the industry selector. The header goes straight to Brain Food. The last page leads to the reader’s own saves. With admission closed, stories stay in the same browser. The option to take the newest saves to a free account appears only when the existing reader check passes and only on the last page. Nothing transfers on a turn.

The print rules live in `lib/magazine.ts` and `components/edition/reader.mjs`. Each set has at most three stories. The first set uses the same choices as the desktop front page. The next sets take the remaining stories in order. A long headline runs as copy under the industry name. A summary over 36 words or 210 characters gets space on a separate page in portrait. Lines are measured in the loaded face and repaginated when the window or text size changes. A damaged item over 2,400 characters leads to the full source. The comparison needs two distinct names and a current measured period. Keep the date and any gap in the figures. Every page needs a picture, a graphic or a drawing. A desk photograph or built-in illustration stands in for missing artwork. Never crop a cover. Never print a photograph without its required credit.

The reader fits the visible window at up to 760px wide and on touch screens up to 1,024 by 540px in landscape. Quiet picture movement can be paused. Reduced motion gives instant changes. Loss of WebGL leaves a canvas turn. The full list at `/?view=list` is also the fallback with scripts or canvas unavailable. Article, archive and saved pages keep their own layouts. Run `npm run check-reader` with Chromium for the paged and list editions.

In the phone list view the same Edition is a run of sheets, one column wide (`components/edition/CardsEdition.tsx` and `cards.css`; the picture cards of 1 Dec 2026 are retired with the same ruling). A butter header stays at the top of the screen with the mark and Brain Food. The opening sheet has the question, where to start, today's stories as ruled rows, and the industries as words to press. Each of today's stories is then read in full on its own sheet, with no tap: a shared story link goes to its sheet. Every other story is a ruled row with its picture that opens a card over the page; the card says where it is in the run and Next story moves through them. Overview opens the panel. Brain Food and More stay in the header all the way down: Brain Food opens the subscription panel and More the menu of industries, with pictures and counts, and of the publication's pages; the closing butter sheet has the same way to subscribe on the page. On a phone on its side the question runs in two lines, so what follows it is on the first screen.

On the first homepage visit of the day, ink rises inside the square mark and the sheet lifts (`components/Splash.tsx`). Direct story and subscription links, reduced motion, disabled scripts and repeat visits skip the intro. Use `/?splash` to test the animation under automation with motion enabled.

Every Subscribe is a link to Substack's own page. With `box.on` true in `content/site.json`, as it has been since 27 December 2026, a press opens Substack's own email box in the link's place (`components/SubstackBox.tsx`), and nothing of Substack's loads before that press. The reader types the address once, in Substack's form. This site never sees it and never says whether it worked. With scripts off the link opens Substack's page.

Instagram’s profile link, `/go/subscribe?from=ig&src=bio`, answers at once on www with a plain page and one link to Substack. The same page is at [/subscribe](https://www.makeyourmindup.ai/subscribe). Both work without JavaScript, cookies or the news feed. If the address bar still shows `l.instagram.com`, the browser may still be waiting for Instagram. Opening the plain page in a browser skips that step.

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
| `components/edition/` | The desktop front page (`Edition.tsx`, `Opener.tsx`, `calm.css`, `opener.css`, `week.css`), the phone edition (`CardsEdition.tsx`), the Brain Food sheet and its link to Substack (`Subscribe.tsx`), the full feed and the `/creative-24` share table. Ask, Listen and the desks' markets (`Markets.tsx`, off the industry pages since 3 December 2026) stay unmounted. |
| `public/hub/`, `app/fonts/`, `public/fonts/` | Stills, credited Commons portraits, the wordmark and the self-hosted fonts served by next/font. `public/fonts/` holds a copy of the text face for the direct sign-up page, which loads no stylesheet of the site's; the licence is beside each. The share pictures (`lib/share-card.tsx`) are drawn with `Anton-Regular.ttf` and two static cuts of the text face, `EpundaSlab-Regular.ttf` and `EpundaSlab-Bold.ttf`, made by `scripts/epunda-cuts.py`. |
| `components/Splash.tsx`, `lib/square-mark.ts` | The first-visit splash and the v5 square mark it fills. |
| `app/api/subscribe/` | Tells a page opened before 27 December 2026, which can still post an address, that the request was not made. It reads, keeps and sends no address. |
| `app/go/[target]/`, `app/subscribe/`, `lib/signup-html.ts` | Validated Instagram arrivals and the plain page on butter in the News Bill look, with one link to Substack's own page. Its policy lets fonts come from this origin only, and the page draws in system faces if they do not arrive. |
| `app/members/`, `members-files/` | The existing members gate and protected files. Files stay outside public. |

The page revalidates every 900 seconds. The site takes no email address. Every way to subscribe links to Substack's own page with validated campaign tags, and nothing is counted as a sign-up. The site's own form was removed on 27 December 2026: Substack answered it with a welcome redirect that proves nothing (it also comes back for a request with no address), and an address sent that way never reached the subscriber list. Bring a form back only when an address it sent has been seen on that list. Brain Food copy checks the archive before it names Saturday. The publisher's structured data identifies the organisation. Legal pages, robots, sitemap and llms.txt retain their own routes.

## Finding and citing an edition

The pages beside the Edition (the six industries, `/editions`, `/creative-24`, `/why` and the page for a missing edition) share `components/edition/SectionPage.tsx` and `discovery.css`: a band of one sheet colour with the mark, Brain Food and the page's name (butter, or the `paper` the page asks for), then the page's own paper with stories, days and prices as ruled rows. The name fills the measure (`BillTitle` in `components/Bill.tsx`): one line on a desk, and on a phone lines that each fill it. The members, terms and privacy pages have the same band, in `.util` in `app/globals.css`, with their parts as ruled rows. The reading view that All stories opens is styled at the foot of `edition.css`. The archive at `/editions` reads the hub's `?archive=1` list. The six desks link stories from the latest 14 published editions to `/edition/YYYY-MM-DD#story-id`. A dated page accepts only a validated snapshot for that date. Today's data refreshes after 15 minutes and historical data after an hour. The Creative 24 methodology and constituents live at `/creative-24`.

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

With a local server running, use `npm run check-subscribe-journey -- http://127.0.0.1:3100`. Substack is a stand-in, so nothing leaves the computer and nobody is signed up. The check presses each way to subscribe on a phone and a desktop, and with scripts off. It holds that nothing of Substack's loads before the press, that the link or the box carries the page's public tags, that the box shows the whole email row and its terms, and that the site itself posts nothing. It cannot establish delivery. `npm run check-signup-box` measures Substack's real form, and `.github/workflows/connections.yml` runs it every morning.

The publication's kill list checks the existing copy and the Edition's fixture and interface text. Its number warnings still need editorial judgement. Tests cover the members gate, catalogue, snapshot validation, fallback, every sector cut, attribution, image reuse and cited retrieval.

The layout audit checks 320, 360, 390, 412, 768, 844 and 1280 pixel widths at 100% and 130% text. It exercises every industry cut, the Brain Food sheet, the full feed, the splash and its skip, the page without scripts and every public HTML route added for discovery. On a phone it checks that each of today's stories shows its summary, reason, question and comments on the page wherever the desktop page has them, that a row on the opening sheet goes to its story, that the other stories open as cards under real touch, and that only one address field is on screen at a time. On five laptop sizes and on the phone it also measures every headline the headline setter drew: the opening question must run from one edge of the measure to the other on each line, no headline line may pass its measure or sit on the line under it, and nothing may lie over a link beside a headline. To see how it does on the day's own news, run it against the published site or a local server. The horizontal sector selector and feed filter bar scroll within their own bounds.

It also reads every kind of page, the page for a missing address and every panel that opens over the Edition, in both themes, on a phone and a desk: all text must stand at least 4.5 to 1 against the colour it sits on and be at least 14 pixels tall. The floor was 2.2 to 1 until 26 December 2026. Fix the page, never the floor. In the same places it presses Tab through every control and measures the focus ring: 3 to 1 or better against the sheet it is drawn on (`--ring`, set by each sheet in `components/edition/bill.css`). It checks that the desktop header is one line with its date whole for every industry from 761 pixels up, that each story's picture fills its sheet on a tablet (the frozen edition holds one of the publication's own pieces, with its cover), that the whole question is on the first screen of a short window, and that the phone header and the footers give every link 44 pixels.

To save pictures of the running site, run `npm run shots -- http://localhost:3100 ../../.review/screenshots`: every screen of the home page at 1440 by 900 and 390 by 844, with the story card, menu, Brain Food, Overview and All stories. Add `--discovery` for the pages beside the Edition, whole, and `--dark` for the dark theme.

## The two faces

The headline face is Anton and the text face Epunda Slab, both under the SIL Open Font Licence (`app/fonts/LICENSE.txt`). Each file draws a typed ' or " as the real quotation mark or apostrophe, so the words need no editing, and Anton's comma has a shorter tail, so it never touches the line below (`scripts/quote-marks.py`). A headline's capitals, figures and marks travel inside the stylesheet (`app/fonts/anton-caps.css`, 6 KB, written by `scripts/anton-caps.py`), so every headline is right at the first paint, no line is ever cut off and nothing moves; the full Anton file is fetched only for a letter outside them, such as an accent. The plain sign-up page carries its two titles' letters the same way. After replacing a font file run that script, then `scripts/epunda-cuts.py` if the text face changed, then `scripts/anton-widths.py`, which writes the widths `lib/bill.ts` sets headlines from, and `scripts/anton-caps.py`.

The Vercel project's root directory is `apps/cover`. The project's existing production and preview deployment settings apply.

## What is counted, and what is not

The site counts visits, saves, answers kept and presses on a `/go` link, as one number by day, `from` and `src`, with no address and no reader id (`lib/tally.ts`). `npm run tally` prints them.

It has counted no sign-up since 27 December 2026 at 13:16 UTC, because sign-ups now happen on Substack. A zero after that moment means not measured, never nobody. A `signup` count before it is a request that was sent, not a subscriber. Subscribers are read from Substack's own list.

A link's `utm_` tags travel to Substack with the reader (`lib/attribution.ts`), so Substack and Google Analytics can still say which post brought a subscriber. Growth's `specs/subscribe-route.json` depends on that.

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
