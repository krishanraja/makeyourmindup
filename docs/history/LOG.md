---
kill_list_scope: canon
---
# History

Older entries rolled out of `NOW.md`. Newest first.


## 2026-12-30 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The morning check of the site's links now turns red after one missed Edition. Before, it accepted one up to four days old. The Edition comes out every day, weekends and Christmas Day included, so from nine in the morning in London today's must be there. An answer that is empty, unreadable, undated or dated in the future now fails with a sentence that says which. Looking back, content-engine has no Edition for 4 December and none for 12 December, before this check existed. This moved no subscribers. (2026-12-28)
- Everything this repository owes to the way from the news to a reader's own Brain is live: pages for companies and pieces, the measured numbers, saves a reader can keep, the page of saves, Save links that Brain Food can carry, and Substack's own sign-up box. On 28 December 2026 every live address in that chain answered. The Brain itself is in CTRL, which still takes only people it has invited, so the site offers no Brain. No Brain Food email had been sent when Substack's archive was read that day. The quality manual now says all of this. (2026-12-28)


## 2026-12-29 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- Substack's own email box is built into every place on makeyourmindup.ai that says Subscribe, and Krish said yes to switching it on (27 December 2026). A press opens Substack's form in the same place, the reader types their address once, and Substack signs them up and says so itself; the site never sees the address and counts nothing as a sign-up. Nothing of Substack's form loads before a press, because it weighs 1.6 megabytes and brings Google Analytics. Checked at phone and computer sizes with Substack's live form and invented answers, sending nothing. Not checked: a real iPhone, Safari or Instagram's own browser. If Substack's colours or its form change, `npm run check-signup-box` in `apps/cover` says whether the strip still fits. (2026-12-27)
- The site now shows its news in pictures: who the AI headlines name, what AI tools cost with a bill that adds itself up, how the shares of 24 creative companies moved, and a photograph or a company's own logo on every story. Every picture updates itself. A reader can save a story, a piece, a company or a number, a Save link in Brain Food lands with the save already made, and the page of saves offers a Brain of the reader's own on the day the Brain starts taking readers. A check walks the live addresses every morning and turns red at the first gap. The folder for the new look of the Substack pages is in apps/cover/substack-kit/look. (2026-12-27)


## 2026-12-28 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The site's own sign-up form is replaced. From 27 December 2026, 13:17 UTC, every Subscribe button opens Substack's own page, on Krish's yes. Pressed through on the live site at a phone and a computer size, signed out, without subscribing. (2026-12-27)
- Sign-ups sent to Substack from our own server do not reach the list. A second address, sent once on 27 December 2026 to the route Substack's own page uses, is not on it either, and Krish saw no new subscribers. The live Subscribe buttons open Substack's own page and are not affected. (2026-12-27)
- The site's own sign-up form is gone. Krish's address of 27 December 2026 never reached Substack's list, and the welcome redirect the form trusted also comes back for a request with no address. Since 13:17 UTC that day every Subscribe button opens Substack's own page, and the site counts no sign-ups: earlier `signup` counts are requests sent, never subscribers. (2026-12-27)
- A link called The numbers now stands at the foot of every page of the site that has a foot, on phones and on computers, so a reader can reach the measured numbers from anywhere. It was approved on 27 December 2026. It touches three small places that belong to the redesign session: the shared link row, the members and legal footer, and the foot of the phone front page. (2026-12-27)


## 2026-12-27 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The site now has a page called The numbers, at /numbers, and one page for each of eight measured numbers, such as how media job adverts have changed and how many US businesses use AI. Each says the answer in one sentence, names its source, says what it leaves out, and has a chart a reader can slide along. The figures come from the AI observatory through content-engine, which checks for newer ones every day. The industry pages show the numbers that belong to them, the OpenAI and Anthropic pages show how often their code is fetched, and the companies page links to them all. A link at the foot of every page waits for Krish, because that part of the site belongs to the redesign session. Krish asked for the numbers on 27 December 2026. (2026-12-27)
- A reader can answer a story's question in one line, built and switched off. The line stays in their own browser. When a later story asks something close, their line comes back under it, or waits for them on /your-answers, and they say whether it is still true or they have changed their mind. One page, /your-answers, holds everything they have answered, a map of the companies in those stories, and the Brain Food box. Nothing is live: no Brain Food email has ever been sent, and the boxes appear only while one has gone out in the last seven days. (2026-12-27)
- 2026-12-27 the quality manual's sign-up part says what was tested and rules out sending from the server.
- 2026-12-27 The first screen, the sheet, the closing block, the company pages, a reader's own answers page and `/subscribe` show one Subscribe button that opens Substack with the campaign tags kept. The privacy page says so. The old form's code is in git, before this change.
- The company pages are live, and a fault in how they read past editions is repaired. Each refresh asked the news feed for every past edition again; now each is asked for once a week. If the feed is down, the sitemap, the industry pages and llms.txt keep their companies, where the first version dropped them. No reader sees any difference. (2026-12-27)
- 2026-12-27 The privacy page says that answers stay in the browser and that we count answers kept, never what they say. Set its date to the day this goes live. The terms page keeps its own date. The three files under the edition's own components each gain one line, below the first screen, so the Instagram link test is not affected.
- The site now shows who keeps coming up in the news. A company that three or more stories name gets a page with all of those stories, who else is in each one, the question each one left open, a map from one company to the next, and a box to join Brain Food. Eleven companies had one on 27 December 2026, the day Krish said the pages could go live. (2026-12-26)
- The whole of makeyourmindup.ai now wears the look Krish approved from pictures on 25 December 2026, called the News Bill: sheets of flat yellow, coral, lilac and mint, headlines that fill the width of the page, and one plain text face. It covers the home page on desks and phones, every page beside it, the sign-up pages, the opening animation and the share pictures, in light and dark. The front page keeps the email box that went live earlier the same day, drawn in the new look and whole on the first screen. It is on the branch claude/venture-look and is not live until that branch merges. (2026-12-26)
- 2026-12-26 New pages at /companies and /companies/<name>, linked from the six industry pages, the sitemap, llms.txt and the Markdown copies. They use only what each edition already carried and the site dropped the next morning. The only change to a page readers have today is one short list of names on an industry page. A sign-up there is counted under `company`. The home page is not touched, so the Instagram link test is not affected.
- The first real sign-up through the first-screen email box was made on an Android phone on 26 December 2026, and the counter recorded it as `site-first`. Nobody has yet read the address on Substack's subscriber list, and Safari on an iPhone is unchecked. (2026-12-26)
- The site can now turn an approved answer piece into a page at /answers/ and check that the live page may be declared to answers-engine. No piece is approved, so no page exists and nothing a visitor sees has changed. (2026-12-26)
- 2026-12-26 Every pull request now fails if any text on the site is smaller than 14 pixels or stands less than 4.5 to 1 against its background. Two things still carry the old look and are the next jobs after this one: pull request 110 (saving stories and the question card) must be redrawn on top of this look before it can merge, and it stays held until Brain Food has been sent; and the brand kit, the email signature and the Substack page, which content-engine redraws first.
- The screen a reader sees after subscribing in the first-screen email box is redrawn and live (#142, deployed by 21:51 UTC on 26 December 2026). (2026-12-26)
- 2026-12-26 `NOW.md` and the build list asked for an iPhone; they now record the Android sign-up. #110 (saving a story and the weekly question page, built on 9 December) is closed on Krish's yes: it was built around a Brain Food email that has not gone out, and it conflicted with the site in 19 files. Its commits stay readable at `refs/pull/110/head`. Start fresh from its notes if Brain Food sends and readers ask to save stories.
- The email box on the first screen is live (#139, first seen at 20:34 UTC on 26 December 2026). Step PS1 stays open until a real person subscribes through it and is counted. #138, the new look for the whole site, redraws the same screen, and a test of the Instagram profile link will compare weeks of sign-ups through it. (2026-12-26)
- The front page has an email box on its first screen, on a phone and a desktop, built from the picture Krish approved on 26 December 2026. It went live that evening (#139). (2026-12-26)
- 2026-12-26 Two short lines replace the offer and the large message, and on a phone the Brain Food button goes once someone has joined there.
- The site can now tell which of its own forms an untagged sign-up came from: the Brain Food sheet, the end of the Edition or the plain page at /subscribe. A tagged arrival is counted exactly as before. (2026-12-26)
- 2026-12-26 For whoever works on #138: nothing that changes the first screen may go live from the first Monday of the link test until its last week ends. The earliest start is Monday 4 January 2027, and no date is set. #138 now conflicts with main in five files under `apps/cover/components/edition/`: CardsEdition.tsx, Edition.tsx, Opener.tsx, calm.css and opener.css. It needs to carry the email box in its own look: `FirstScreenForm` from `Subscribe.tsx` goes in the opening sheet on a phone and a desktop, and the walk in `npm run check-reader` proves it still works.


## 2026-12-26 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The two lines in the North Star file that say which of Krish's goals this project helps, and what the project is for, are now plain sentences that make sense to someone who has never seen it. The North Star, its number, target and date are unchanged. (2026-12-25)
- 2026-12-26 A sign-up from the box is counted as `site-first`. On a desktop "Start reading" and "Why us" are links beside it. The sign-up walk in `npm run check-reader` now covers the box.
- The North Star file now names the goal of Krish's that this repository serves, and says in one line what the repository is there to do. Its North Star, number, target and date are unchanged. (2026-12-25)
- docs/QUALITY_MANUAL.md now gives each part of the site and its rules a bar, a good and a bad example, a check, a judge and a last result. The layout audit and the sign-up walk, which only ran by hand, now run in a browser on every pull request on a frozen Edition. (2026-12-24)
- 2026-12-24 2026-12-24 the browser checks existed and no pull request waited for them, so faults a reader could see reached the site; the README is now an index that reaches every current document, and panel/PANEL.md no longer states a pass rule content-engine has replaced.
- The Instagram profile link and https://www.makeyourmindup.ai/subscribe serve the Brain Food form without relying on scripts. The first site response on www contains the form. A stall at l.instagram.com can happen before the site receives a request. Dated stories retain their sources and stale newsletter evidence no longer promises a Saturday delivery. A refused address remains editable. Synthetic checks establish no subscriber or delivery count. The held features in #110 stay separate. (2026-12-23)
- 2026-12-22 The fault was seen in content-engine (#1065), and this guard reads checks the same way.
- GitHub sometimes leaves a finished check saying it is still in progress. The hourly stray guard now treats a check run that has a result and an end time as finished, and judges it by that result, so a fully green pull request is no longer held for ever. A failed one still holds the merge, and one with no result yet is still running. (2026-12-22)
- 2026-12-22 The guard counted only the run named Check, so on 29 November it merged #72 while its Repository operating context check was red. That is the only such merge in the last 60 closed pull requests. A new workflow on pull requests must now be named in the guard's list, and a test fails until it is.
- The hourly stray guard merges a pull request only when every check on its head commit is finished and green, whatever its name, and both Check and Repository operating context have run there. A pull request labelled keep is still never touched. (2026-12-22)


## 2026-12-25 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- **No Brain Food has ever been sent.** `/.well-known/publication.json`, read live today, says `last_brain_food_sent: null, sending: false`; the newest Substack post is from 13 November, and the 12 December first send that was planned was missed, as was 19 December. The daily Edition is live. The subscriber reading above is 19 days old. (2026-12-21)


## 2026-12-24 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- 2026-12-21 a sweep on 21 December found the site promising every sign-up an email on Saturday that has never been sent, and a privacy page that said no cookies.


## 2026-12-24 (moved from NOW.md by hand, to keep it under its size cap)

- The cover runs Next 15.5.31 and sharp 0.35.6, and npm audit finds nothing (the version before carried a critical advisory). A new subscriber is promised Saturday only while Brain Food is sending; until then the page says we will email them when the next one goes out. The privacy page names the one cookie the members page sets, the terms describe the site as it is now, and the sitemap takes both dates from the page itself. The Check workflow now runs the canon kill list and the taste backstop tests. (2026-12-21)
- The local cover subscription check exercises a refusal then success with synthetic input and a mocked endpoint on desktop and mobile. It can run with npm run check-subscribe-journey from apps/cover against a local cover server on port 3100. (2026-12-20)


## 2026-12-23 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The subscribe exit carries a single validated post tag to the form, Substack request and fallback. Clicks and accepted sign-ups keep the same anonymous channel and surface. (2026-12-17)


## 2026-12-22 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The daily edition shows content-engine's Big tech moves lane (BigMoves.tsx, bigMoves in lib/hub.ts) under the week's cards on phone and desktop, whole edition only: each card is the source's own headline, who published it and the day, linked to the company's own page, nothing a model wrote. An edition with no lane shows nothing. (2026-12-17)
- 2026-12-15 answer engines can read each page in the same words readers see, and crawler visits become a count, so whether the AI assistants read makeyourmindup can be measured rather than guessed.
- every page in the cover's sitemap now has a Markdown copy at its own path with .md on the end (/index.md for the home page), made mechanically from the HTML readers get, linked from each page as its text/markdown alternate and listed in llms.txt beside its HTML address; a Next middleware counts AI crawler visits (host, path and slug only) to Control Center once AEO_CRAWLER_TOKEN is set on the cover's Vercel project. (2026-12-15)
- 2026-12-08 the members page said the code was in the paid welcome email, the email told readers to reply for it, and the site had no way to the paid plans; now both say the same thing and the site points at the plans once.


## 2026-12-21 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- makeyourmindup.ai/go/subscribe and /?subscribe now open Brain Food on a wide screen. Before, they opened the phone's panel on every screen; above 760px that panel is hidden, so a desktop reader saw no form and the page was pinned under an invisible card (reproduced live in Chromium on 9 Dec at 1440x900 and 1280x800, with and without the splash). A wider screen now opens the Subscribe sheet; a phone opens its panel as before. Same lines as the fix inside PR #110, which merges over them cleanly. (2026-12-09)
- 2026-12-08 three doors read three different send checks; now there is one value and a gate that keeps feature builds behind the Saturday send.
- /.well-known/publication.json read "unknown" because Substack's archive refuses limit=50 with HTTP 400 (25 answers, 30 or more does not; read 9 Dec 2026). The send gate now reads the newest 25 posts: a live read answers "stale" (no Brain Food yet), and the live archive with one injected "Brain Food:" post answers "sending" with its date, so the value updates by itself once an edition is posted. (2026-12-09)


## 2026-12-20 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- Substack reading of 8 Dec 2026 (dashboard, 90 days), the baseline every later bar is set against: 497 subscribers (522 before, net -25, so about -2 a week), 6 paid, 33 new in 90 days, a click rate of 0.15% of delivered, and from makeyourmindup.ai 37 views and 2 sign-ups. Until the site counter has run 7 days these are the only numbers; its first week of visits becomes the denominator for every later bar, set as a rate per visit or per 100 opens. (2026-12-08)


## 2026-12-17 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- 2026-12-08 the cover's tests never ran in CI, and the site's own sign-ups and clicks were counted nowhere that lasts.


## 2026-12-12 (moved from NOW.md by hand, to keep it under its size trim target)

- Built and committed on a branch, not merged, deployed or live: Brain Food's words on the site have one home, content/site.json brainFood, read by Edition, CardsEdition, Subscribe, Glance and SectionPage; the Brain Food sheet, the phone sheet and the end of the edition carry "Members get the working files behind our pieces." to /go/upgrade?from=mym&src=members (counted as go:upgrade), with no price; the members page hint and wrong-code line no longer send a reader round in a circle, and a non-member gets "Not a paid member yet? See the paid plans." through /go; PAID.md puts the members code into the paid welcome email as [MEMBERS CODE] and labels each plan benefit line by the plans it is true for; apps/cover/substack-kit/SETTINGS.md is the numbered Substack checklist with a read-back column; tests/paid-promise.test.ts holds PAID.md, members.json, site.json and the media kit to the same promise with no price; "three pieces a week" is a retired line. Waits on Krish, with the exact words in SETTINGS.md: (1) rows 1 to 10 in Substack (section defaults on, section descriptions, the paid and founding welcome emails with the members code typed in from Vercel, the plan benefits, the expired 25% buttons, the subscribe line on the 19 Oct to 13 Nov posts, the gift message, the one-cadence read), each read back with a date; (2) his ruling on the audio editions and the monthly live session, with its Ruling line, before the pending copy in row 11 replaces anything; (3) whether the release email to existing paid readers goes out. (2026-12-08)
- Built and committed on a branch, not merged, deployed or live: one "Brain Food sent" rule (apps/cover/lib/sending.ts: the newest 50 archive posts, titles starting "Brain Food: ", sending while the newest is 7 days old or less, an unreadable or empty archive unknown); /.well-known/publication.json serves it live every 15 minutes for Mindmake and CTRL; npm run check-sending prints it; the brain-food-sent job in Check (the workflow the stray guard merges on) turns a pull request red while Brain Food is not sending, only when it changes a named feature file (Save, Saved, saves, handoff, /q, the desk feeds, Reading.tsx) or mounts Ask or Listen, with no bypass. Build 1 and honest-copy diffs pass. Today the value reads not sending: no post titled "Brain Food: " has gone out. (2026-12-08)
- Built and committed on a branch, not merged, deployed or live: CI now runs the cover's lint, tests and build on every pull request (a seeded broken test fails it locally); a counts-only site counter (apps/cover/lib/tally.ts) with a page beacon on the revalidating pages, a day token that accepts today and yesterday, crawlers dropped and an increment-only database function as its one write; one exit for new calls to action, /go/<target>?from=&src= (upgrade and subscribe open, ctrl-start answers 404 until Build 7); /api/subscribe counts a sign-up only when Substack accepts it; a Vercel cron writes a daily beat (/api/beat, behind CRON_SECRET) so a quiet day is not read as a missing one; npm run tally -- --days 7 reads counts by from and src with a key for the read-only role mym_site_reader and flags days with no beat and suspect days. The counter is off until its table exists in the fleet database (Control Center's migration 20261231242000) and its settings are in Vercel. (2026-12-08)


## 2026-12-09 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The first live "What people are saying" quotes were four Korean comments, one piece quoted the same person twice, and one story's source was named in Korean. The site now shows only quotes in Latin script, one a person, and shows an outlet named in another script as its web address; content-engine stops all three at the source from the next hub run. (2026-12-04)
- The last of the three story cards had two buttons labelled Close, and the dark one opened the Brain Food sign-up (Krish, 2026-12-04: "this card has two close buttons"). The dark one now reads "Brain Food" and still opens the weekly sign-up; the light one closes the card. (2026-12-04)
- The story card is rebuilt around the picture and the people. Our own piece's Substack cover now shows whole at its own shape (1200 by 630) on the desktop card, the phone sheet and the phone list, never cropped like a photograph, and on the list the story's number moves off the cover's words onto the text. A new "What people are saying" panel (`components/edition/Voices.tsx`) shows public comments word for word in the body face with real quotation marks, one at a time, credited and linked to the source: under the picture on desktop, so each column has one job; last on the phone sheet and on narrow screens. It is inert until the edition sends at least two quotes (`voices` on a news story, `piece_voices` keyed like `piece_questions` for our own pieces); nothing on the site fetches or writes one. (2026-12-03)
- The dated Edition page fills our own piece's summary and cover from its Substack post (`withPosts` in `apps/cover/lib/rss.ts`), because content-engine's hub sends pieces with no summary or cover and the card showed a headline and a question over a stock photo. With summaries present the piece picker now matches the homepage's pick (on 3 December the Reiki piece, not the Meta one). (2026-12-03)
- The canon records Ruling 6 (3 Dec 2026): the book ghostwriter writes is the one ruled exception to the no-name rule and carries its author's byline in its own section of makeyourmindup.ai, apart from the editorial, which is unchanged (media kit, Voice and the kill list). ghostwriter is in the repo brief and AGENTS.md as the writer content-engine's Scripts step calls once one of its scripts passes every content-engine gate and is approved. Nothing was built and no open decision was closed. (2026-12-03)
- The one-line mark (MAKE YOUR MIND/UP with the icon as the O) replaces the horizontal lockup on the site header and footer, the share cards, the email signature strip, the brand kit and its Channel art (the Substack wide logo, the email banner and the share card); every logo in the kit now has a dark and a light version. (2026-12-03)
- 2026-12-01 Brain Food: Weekly Digest, the chomping icon and pull to refresh (2026-12-01).


## 2026-12-04 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- The Substack kit fits what Substack allows (3 Dec 2026, "yes to all, go"): the benefits merged to one free, three paid and one founding line; the editor's profile bio set to the Drive X bio without its web address; and the header wordmark is a transparent version of the Channel art file, so the grained ground no longer shows as a box on the #0C1512 header. (2026-12-03)
- The Overview panel now carries What this week means for you in the slot the share prices left: the "If you" line for the industry the reader chose, or the first card on the whole edition, and a tap closes the panel and lands on the full cards below. No tile shows when there is no card for that industry, so it always leads somewhere. Checked at phone and desktop sizes against a sample edition with cards; the phone panel still fits one screen. (2026-12-03)


## 2026-12-03 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

- makeyourmindup.ai shows What this week means for you from the edition's week_cards: on the phone under today's three, on desktop under the front page, and at the top of each industry page, a card per industry saying what changed and, beginning "If you", what follows, with its source; the section hides itself when the edition has no card. The layout audit's industry check now picks an industry other than the lead's, so it holds on any day. (2026-12-03)
- on a phone, a swipe up at the top of a story scrolls its words (the card no longer catches it and stretches, so nothing is cut off at the bottom), closing a card puts the page back where it was in one step instead of scrolling it from the top, and the Overview panel holds the page still while it is open; the layout audit drives both with real touch input. Share prices are off the reader's path: no ticker or index on the desk pages, no Overview tile, no menu or footer link; /creative-24 stays live, unlinked. (2026-12-03)
- the first North Star reading is in NOW.md: 497 subscribers on 2 Dec 2026, 6 paid, read from the Substack dashboard, the same as on 16 Nov; the Substack kit's About page, free welcome, paid and founding welcomes and benefit lists are the plain versions approved that day (no series names, no knowing quips, no names, no prices, no members code in the email), and a Cowork session applies them in Substack. (2026-12-02)
- the site's tests all pass (45 of 45): the Substack kit test now reads the kit's approved line, "One email every Saturday"; the avatar sprite and its data, unused since the staff box went, are deleted. (2026-12-02)
- content/site.json holds only the copy the site shows (meta, footer, legal, the 404 page and accessibility labels); the old cover's strap, splash, marquee, contents, subchannels, newsstand, platforms, staff box and panel copy is deleted, with the unused StaffBox and PanelSheet components and their types. (2026-12-02)
- the site's own copy says what things are in plain words, with no knowing quips: "Today's three stories" on the phone, "Choose your industry" for the industry picker, "A question to think about" on story cards, "That's all of today's stories" at the end, "Page not found" on the 404 page, "Home" for the old "The cover" links, and plainer notes, screen-reader labels and members copy. The approved canon lines on /why are unchanged; old copy in content/site.json that no page renders was left alone. (2026-12-02)
- the phone layout's headings are Fraunces bold at its display size, sentence case, like desktop: the date card, the feed's section headings (Today, in three; More stories; More pieces), the Brain Food heading, and the section pages' headings (/music and the other rooms, /editions, /creative-24). The menu's labels and the manifesto's section labels stay small capitals. (2026-12-02)
- the front page's "Today's three stories" heading is set in Fraunces bold, sentence case, like the opener headline, so the desktop front page uses Anton only in the wordmark. (2026-12-02)
- the desktop opener headline and the manifesto heading are set in Fraunces bold at its display size, sentence case (option B of the six mocked headline fonts), wrapping with "the work?" kept together; Anton stays on covers, video and the front page's section heading. On short laptop screens the grown cards no longer cover the industry picker, and their titles read over bright or lettered pictures. The layout audit checks the picker stays clear. (2026-12-02)


## 2026-12-02 (moved from NOW.md by scripts/qa/now-trim.mjs, to keep it under its size cap)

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
- The site sets nothing in italic, the splash included: emphasis, quotes and asides stay upright, the italic font is no longer loaded, and the share cards' strapline is upright. (2026-12-01)
- The Saturday email is called Brain Food and the site leads with today in three; the media kit, the repo brief, AGENTS.md, the cover README and panel/PANEL.md (the Edition's curation gate: an idea, another angle, a question, and a prosecutor for plain news) say so. (2026-12-01)
- The cover is rebuilt as approved on 1 Dec 2026: the Brain Food splash on the first visit of the day, a calm front page of today's three with a question to sit with, and one-step subscribe to Brain Food from every screen. It reads question, lenses and curation from content-engine when the hub supplies them. (2026-12-01)
- The cover reads the edition's trend lanes (money, behaviour, technology) from content-engine's hub and shows them as "What's moving in AI" after this week's pieces, each lane's line of what is moving and why beside its own checked stories. The section stays hidden until a lane has a story, and a bad lane is left out, never the edition. (2026-11-28)
- The Substack welcome email draft no longer offers an email per piece; v5 sends one email every Saturday to all subscribers. (2026-11-28)


## 2026-12-02, later (moved from NOW.md, to keep it under its size cap)

- The v5 docs now teach a cold session the rebrand: the narrowed North Star reader, the promise and the 5 Whys in NOW.md, a v5 header and Krish's approved positioning lines (27 Nov 2026) in the media kit, the Substack kit on ink with Edition-first draft copy, and the brand kit README and zip regenerated with the footnote and opener exception. (2026-11-27)
- The brand-kit zip carries Drive's current Channel art note (00 WHICH FILE GOES WHERE), which now records that the Library matches (content-engine #1002) and the two Substack files are confirmed. (2026-11-26)
- The brand kit draws no art of its own: scripts/brand-kit-v5/build.py packages Drive's Channel art (the v5 Library's renders) byte for byte against its MANIFEST.sha256, and logos/ ships only the icon, the wordmark, the horizontal lockup and S3h, on ink. The on-light and stacked lockups are retired. (2026-11-26)
- AGENTS.md and project-documentation/02_REPO_BRIEF.md now carry Krish's ruling of 2026-11-26 ("I want everything to be one harmonious engine"): content-engine makes every asset, the derived posts and captions included, and growth-makeyourmindup posts, schedules, distributes, measures and grows subscribers, making no assets. (2026-11-26)
- NOW.md is trimmed to leave room for the notes folding in from #51, #55, #58 and #61: its eight oldest dated entries now sit verbatim in docs/history/LOG.md. (2026-11-26)
- brand-kit/makeyourmindup-brand-kit.zip is the v5 kit, built by scripts/brand-kit-v5/build.py from content-engine's v5 marks and fonts: the icon and lockups, Anton, Archivo, Fraunces and DM Mono, the v5 colours, and every profile image and its copy under Channel art. Krish's PC unpacks it into Drive's 1 Brand kit (permanent). The v1.5 zips in docs/brandbooknew are removed. (2026-11-26)
- Every page shares a generated card in the house design: ink ground, the v5 wordmark, a mint label, the Fraunces headline, the lead photo when there is one and the motto. With no published edition the homepage card reads "AI news for the creative industries, every morning." The v5 icons and manifest stay as they were. (2026-11-26)
- The Edition cover scrolls every constituent's delayed close in a live-moving ticker, filters it by desk and animates from the lead to the sign-up, with a reduced-motion fallback. Chrome runs at 1280 and 390 px pass the layout audit, cut CLS to about 0 from 0.042 and 0.045, and keep LCP within noise. (2026-11-26)
- makeyourmindup.ai has permanent dated edition pages, six subsector desks, a Creative 24 dataset page, an edition archive, sitemaps, a news sitemap, an Edition RSS feed and llms-full.txt, with per-page titles, canonicals and structured data. The build, 37 cover tests, the phone layout audit and a 9-route overflow audit at 320, 390 and 1280 px pass. The homepage keeps its dated fallback edition when the hub has none. (2026-11-26)
- 2026-12-01 Brand, top bar and Brain Food sign-up fixed on phones (2026-12-01).
- 2026-12-01 The phone layout is the card edition (2026-12-01).
- 2026-12-01 No italics anywhere on makeyourmindup.ai (2026-12-01).
- 2026-12-01 Docs now name the Saturday email Brain Food and record the Edition's permanent curation judge in the canon (2026-12-01).


## 2026-12-02 (moved from NOW.md, to keep it under its size cap)

- 2026-11-28 apps/cover/substack-kit/COPY.md (welcome email, still marked Draft until approved for pasting).
- 2026-11-27 docs/NORTH_STAR.md, NOW.md, project-documentation/01_MEDIA_KIT.md and 02_REPO_BRIEF.md, apps/cover/substack-kit/COPY.md and README.md, scripts/brand-kit-v5/build.py, brand-kit/README.md and makeyourmindup-brand-kit.zip (README and START HERE only), AGENTS.md stray-branch rule.


## 2026-12-01 (moved from NOW.md, to keep it under its size cap)

- 2026-11-26 The 26 Nov kit had drawn its own profile set, which broke Krish's 25 Nov rulings (banners with text, the retired stacked lockup, an off-ink wordmark); the channels session caught it and rebuilt Channel art from the Library.
- 2026-11-26 Krish, 26 Nov 2026: "I wanted the makeyourmindup square", "Square word mark with the icon as the O"; the bare icon had been used as the avatar.
- 2026-11-26 apps/cover/substack-kit (images removed, README, COPY.md, email-signature), apps/cover/public/brand/email-signature-banner.png, apps/cover/content/site.json, scripts/brand-kit-v5/build.py, brand-kit/makeyourmindup-brand-kit.zip, brand-kit/.gitignore, NOW.md.
- 2026-11-26 The cover now gives readers a reason to come back every morning and a direct path to subscribe; its effect on subscribers is not measured yet.
- 2026-11-25 apps/cover/substack-kit/COPY.md (About page and welcome email), apps/cover/components/edition/Edition.tsx (subscribe box), apps/cover/tests/promise.test.ts (refuses three emails a week, the Monday, Wednesday and Friday email and one email a morning).
- 2026-11-26 Krish ruled on 2026-11-26 that content-engine makes every asset (derived posts and captions included) and growth-makeyourmindup only grows the channel; AGENTS.md and the repo brief now say so.
- 2026-11-19 The paid tier's reusable files now exist (Ruling, Krish, 2026-11-19: files on a code-gated members page).
- 2026-11-19 Krish ruled the publication always has good humour, welcome emails included, and set what each paid plan gets (2026-11-19).


## 2026-11-26 (moved from NOW.md, to keep it under its size cap)

- The brand-kit builder no longer writes the prediction format: mind.the.gap's device "says where they lead" instead of "ending in a dated call", and the house rules say "Where the record runs out, we say so." instead of "Misses go up as big as hits." (Ruling, Krish, 2026-11-18: "i have abandoned the prediction format, it feels lame"). The Drive brand kit and its PDFs still carry the old copy until the kit is rebuilt. (2026-11-18)
- makeyourmindup.ai/members serves 10 figures from 4 published pieces (2, 4, 11 and 13 Nov) behind the members code, each labelled with its printed title; two figures that are screenshots of others' material stay off it. (2026-11-19)
- Paid plans ruled and written into the media kit and PAID.md: monthly gets one brain module, annual adds the monthly live session and the Real-or-Theatre Desk, founding adds every brain module and a check-in once a month. Welcome emails carry the publication's humour. makeyourmindup.ai/members is built behind MEMBERS_CODE. (2026-11-19)
- The Substack kit's copy carries the Saturday promise, one email a week with the week's pieces and the news that matters (Ruling, Krish, 2026-11-25: one email a week; design in growth-makeyourmindup docs/plans/2026-11-25-weekly-edition/). The site description moved to The Edition and promises no cadence. The Edition's subscribe box now promises the Saturday email in place of "One email a morning". (2026-11-25)
- Every makeyourmindup profile picture is the S3h square lockup, MAKE YOUR MIND/UP with the icon as the O, sized inside the circle crop: Channel art profile-picture-1080.png, the v5 Library's render, plus logos/makeyourmindup-square.svg and a transparent copy; the Substack logo stays the icon. (2026-11-26)
- The last pre-v5 leftovers are gone. The retired Substack kit images are removed and the kit README points to the v5 Channel art in Drive. The email signature strip at /brand/email-signature-banner.png is the v5 lockup on ink with the motto, rendered from banner.html. NOW.md, the brand-kit ignore note, the welcome image alt text and site.json no longer describe v1.5 or the felt robot. The kit's bios keep "AI" capitalised and the zip is rebuilt. (2026-11-26)
- The Edition is live at makeyourmindup.ai: the daily creative-industry news hub with its six desks, the Creative 24 board, dated edition pages, the moving ticker, scroll motion and v5 share cards (#56, #57, #59). (2026-11-26)
- No branch is left unmerged: the hourly stray guard (.github/workflows/stray-guard.yml) deletes merged and closed-PR branches, opens a pull request for any branch idle six hours, marks drafts idle a day ready, merges green ones and lists the rest in one issue; AGENTS.md tells every session to read open pull requests first and land or delete its branch. (2026-11-26)
- `docs/decisions/2026-10-29-wave-3-for-krish.md` holds what waits on Krish here: the cover redeploy (live through PR #29's merge; the photo-file rename, PR #32, merged and live on 2026-10-29), the dry runs (calibrate or retire, recommended retire), the media kit's three dry-run decisions, the TikTok and X tiles (no tiles live; the handle version needs new publication accounts), and a Substack settings checklist read live on 2026-10-29. (2026-10-29)
- AGENTS.md, README.md, the repo brief, the step plan and the two machine scaffolds now say what is true: this repo is the cover and the canon; content-engine makes the publication and its publish board, the weekly content calendar that keeps itself current; Growth files every post in its 3 Posts folder; Control Center's Content tab was then two approval queues (since 11 November it is the one live board, above). (2026-11-03)
- The newsstand takes each piece's cover from Substack's archive (the RSS enclosure has been the video post's sound file since 24 October) and its YouTube video and Short from content-engine's public catalogue (`catalogueUrl`, the engine's own Vercel host), fed by its hourly publish watcher; the cards show Watch and Short beside "Read it" (option A; Ruling, Krish, 2026-11-11: "A for the cards"). A failed feed keeps the last good page. Live on 2026-11-12. (2026-11-11)
- The cover masthead no longer carries the dateline ("Vol. 01 · Issue 00", "Mon · Wed · Fri", "Free to read"), at Krish's request. On a phone the masthead is now the logo alone; on desk and landscape tablets it is the logo and the section key with its days. `cover.issue` and `strap.left` left `content/site.json` with it; `strap.centre` and `strap.right` stay, because the Substack kit (`scripts/render-kit.mjs`) still reads them. Kill list, type check, build and tests pass; checked in a browser at phone and desk width, no sideways scroll. (2026-11-11)
- README.md, AGENTS.md and the repo brief name the publish board as content-engine's view drawn live in Control Centre's Content tab, content.krishraja.com/board as its read-only archive, and point at content-engine docs/PUBLISH_BOARDS.md (Ruling, Krish, 2026-11-11: one live board, in Control Centre; the old board is a read-only archive). This repository puts nothing on the board. (2026-11-12)
- The cover's Organization JSON-LD is named "Make Your Mind Up", with makeyourmindup as its alternateName, and its sameAs lists the publication's Facebook page beside Substack, YouTube and Instagram; llms.txt lists the Facebook page too. Facebook has no tile on the cover, and the structured data still carries no Person or founder node. (2026-11-13)
- Video rendering stays in content-engine's video engine on Remotion, which already draws this repository's brand kit (its three logo files match by sha256); HyperFrames is not installed. One branded component was rendered through it as proof (`docs/decisions/2026-11-15-video-rendering.md`). (2026-11-15)
- The cover no longer promises scored calls. Ruling (Krish, 2026-11-17): "I don't do dated-and-scored make-your-mind-up pieces because it felt quite tacky and gimmicky. I don't really have the clout such that my opinion can hold up in official scores." The scoreboard section, its components and config are removed; the marquee, captions, mind.the.gap line, legal note, Substack welcome and paid copy, media kit and step plan no longer mention dated or scored calls or the verdict archive. (2026-11-17)
- a Claude Code SessionEnd hook (`scripts/taste_backstop.py`, from growth-makeyourmindup, tagged `publication` (the venture_registry slug) and `krishanraja/makeyourmindup`) keeps only Krish's own lines that a local filter flags as a correction or rejection, scrubbed of secrets, in the ignored `.scratch/taste/backstop.jsonl`; it sends nothing. (2026-10-29)
- NOW.md is 11962 bytes under a 16 KB cap that `npm test` and the new `Check` workflow enforce (`scripts/qa/now-size.mjs`); its four "What changed recently" entries from 2026-09-24 to 2026-10-05 now sit verbatim in `docs/history/LOG.md`. (2026-10-29)
- `apps/cover/vercel.json` carries `ignoreCommand: git diff --quiet HEAD^ HEAD -- .`, so once merged, Vercel builds production only when a push changes `apps/cover`; replayed on past commits it skips the AGENTS.md-only canon sync (`7402394`) and builds the tiles change (`a1cd10b`). (2026-10-29)
- the cover's photo files are `editor-*.jpg`, so once deployed no served address names him; the build's `llms.txt` and JSON-LD name the publication only (verified in `.next/server/app`). The live site already serves the no-name copy: merging PR #29 deployed production at `8fbe692` on 2026-10-29, because every push to main deploys the cover. (2026-10-29)
- `npm run gate:canon` passes (12 files, 0 vetoes); AGENTS.md now opens with its `kill_list_scope: canon` front matter, above the hand-added North Star block, so the kill list reads it as canon again. (2026-10-29)
- 2026-11-17 apps/cover (Scoreboard and FlapCounter removed, content and config edited), substack-kit/COPY.md and PAID.md, project-documentation/01_MEDIA_KIT.md and 03_STEP_PLAN.md.
- 2026-11-15 docs/decisions/2026-11-15-video-rendering.md with its props and stills; the repo brief names the brand kit and the video engine that pins it.
- 2026-11-13 The requested schema.org block carried a founder node naming him; asked against the 28 October no-name ruling, he chose to leave the founder out (2026-11-13). The Facebook page sits in config.json under platforms as a profile with no tile (ProfileKey in apps/cover/lib/content.ts).


## 2026-11-19 (moved from NOW.md, to keep it under its size cap)

- 2026-11-11 apps/cover/components/Cover.tsx, Cover.module.css, content/site.json, README.md.
- 2026-11-12 the newsstand's closeout note of 11 November had a leading dash on its North Star check line, so the fold job failed on every push to main from then; it is folded by hand above. The cover went live without his name on 2026-10-29 and the content-engine key works, so both stale lines were corrected, and two older entries moved to `docs/history/LOG.md`.

## 2026-11-12

- moved from `NOW.md` verbatim, to hold it under the 16 KB cap; the first two were its oldest "What changed recently" entries, the third a settled decision that sat under "waiting on Krish":

  - 2026-10-29 **Nothing in this repository's public copy names him.** Ruling
    (Krish, 2026-10-28): "Remember, no content refers to Krish, ever." He picked
    "We" for the article's voice, "No, personal stays personal" for his own
    accounts, "Drop it" for the face in the byline and "Yes, block it" for
    other people called Krish. The kill list's `personal_name` veto
    (`dfc9b75`, `aed9b26`), the cover and Substack kit in "we" (`ce9713b`), the
    media kit's publication byline (`f655c62`), and no TikTok or X tile
    (`a1cd10b`). content-engine re-vendored the kill list at `c13d8e2`. Not
    deployed.
  - 2026-10-28 **content-engine is the one ideation path; this repo keeps the
    cover and the canon.** Ruling (Krish, 2026-10-28): "content-engine, which is
    not a mindmake product, it's a makeyourmindup product", and "Content-engine
    produces content for makeyourmindup.ai, which is hosted at makeyourmindup
    repo". `project-documentation/02_REPO_BRIEF.md` now carries the ownership
    table across content-engine, growth-makeyourmindup and Control Center, and
    `engine/ENGINE_SPEC.md`, `engine/INTAKE_RUNNER_SPEC.md` and Phase 5 of
    `project-documentation/03_STEP_PLAN.md` are marked superseded. content-engine
    vendors `scripts/qa/kill-list.mjs` and `quality/panel/kill-list.v1.json`
    pinned to commit `54cd67d` and runs them before any paid call.
  - **The Substack address.** Settled on 2026-10-05: the publication lives at
    `home.makeyourmindup.ai`, a word that covers the videos as well as the
    writing. The cover's Subscribe button and feed point there; Substack's own
    name for it, `mindmakerlive`, stays in its API.

## 2026-10-29

Moved from NOW.md "What changed recently" on 2026-11-19, to keep NOW.md under its size cap:

- 2026-10-29 Krish chose "Local file, runner posts" on 29 October 2026, so the runner that holds the Control Center key posts them to `taste_reports`, not the session.
- 2026-10-29 every merge to main deploys production, so even docs-only PRs here republish the cover; the pack offers an ignored build step for him to decide.
- 2026-10-29 NOW.md had grown to 14926 bytes with no limit; the cap is growth-makeyourmindup's figure, so the chain's two NOW.md files share one rule.
- 2026-10-29 NOW.md's "not yet on the live site" was stale; the redeploy happened through the merge of PR #29, and the photo addresses are the one live residual.
- 2026-10-29 the North Star block had been prepended by hand on 2026-10-18 above the front matter; ai-harness owns no writer for that block (its proposal of 2026-10-22 says so), so the fix is here, not in the harness renderer.

- moved from `NOW.md` verbatim (W2.12), to hold it under the 16 KB cap that `scripts/qa/now-size.mjs` enforces; the 2026-10-28 and 2026-10-29 entries stay there:

  - 2026-10-05 **follow.the.money moves to Mondays and under.the.hood to
    Wednesdays, on the cover and everywhere else.** Decision (Krish,
    2026-10-05): "Let's just make follow the money permanently a monday thing,
    and swap it out." The cover lists and lays out the sections in the new
    order, the brand line is "We follow the money, look under the hood and mind
    the gap.", the Substack kit, media kit, slate page and kill list self-test
    follow, and the brand kit is v1.5 with only the days and the order changed
    (`7733341`). The live table changed with control-center migration
    `20261005170000`; each section keeps its colour, sticker and question.
  - 2026-10-04 **The cover gained the panel and lost the commentary under the
    subscribe button.** Ruling (Krish, 2026-10-04): the judges are drawn faces,
    never the felt robot, on one small card found from the staff box (`c5fcd15`,
    `e06e8b9`). The form's status line, the footnote and the asterisk on "Free
    to read" went, and the cover photo took the freed height (`c068dd4`).
  - 2026-09-26 **under.the.hood runs every Monday, and the old names are gone from
    the living files.** Rulings (Krish, 2026-09-25 and 2026-09-26): the
    subchannels are follow.the.money and under.the.hood, "every single instance";
    then "Correct the engine's table and anywhere else, its out of date", after
    the cover promised Mon, Wed and Fri. `venture_formats` and `content_cadence`
    read Mondays, 1 a week (control-center migration `20260926150000`). The
    slate picker now fills under.the.hood as a fixed slot like the other two
    (it was a half slot behind a raised bar of 7.5), and prints the standing
    questions the cover prints. The media kit, the intake spec, the dry runs and
    this file use the live names; the retired list in
    `project-documentation/02_REPO_BRIEF.md` had follow.the.money as retired and
    now lists split.the.bill and lift.the.lid instead. The rulings log, the applied
    migrations, the calibration records and the W38 run keep the names they were
    written with.

  - 2026-09-24 to 26 **The cover is live, with its brand kit.** Ruling (Krish,
    2026-09-25): the cover takes makeyourmindup.ai, and the Cannes funnel stays
    offline until mm-ctrl hosts it (`73735f5`). `apps/cover` is the front door
    (`7c5572e`): Monday first, the new house rules and the paid-tier copy
    (`b07469b`), every section on one screen (`522e7f3`), the operating-theatre
    cover and the standing robot for the Substack welcome image (`e845606`,
    `a97d922`). The Substack kit, the paid welcome email and the media kit's paid
    prices landed alongside (`b64822a`, `345dc8e`, `3842d31`); the kill list gained
    a `paid_tier` scope that may name CTRL and nothing else (`0849068`) and retired
    the old subchannel names (`b8718b3`); the media kit carries the three questions
    as Krish means them (`78a9859`). Brand book and kit v1.4, with the felt robot
    and its stamps, are in `docs/brandbooknew/` (`a995a0c`).

## 2026-10-19

- decision (Krish, 2026-10-19): "Can you make sure all of these business sites have consistent sitemap.xmls, terms, privacy and a subtle note saying it's a Mindmaker LLC company? I actually have Mindmaker LTD in the UK and Mindmaker LLC in the USA." The cover gains `/terms`, `/privacy`, both in its sitemap, and a footer note naming Mindmaker LLC and Mindmaker Ltd. Mindmaker stays a retired name: the kill list gains a `legal_entity` scope that allows only those two exact company names, used by `apps/cover/content/legal-entities.md` alone. No contact address was added, because the media kit still marks it open.

## 2026-10-06

- feedback (Krish, 2026-10-06), of a subscriber's Outlook showing the launch post's email with no pictures: "is there any way around this?" Outlook hides pictures from a sender the reader has not trusted yet. In `45f76de`, the welcome email in `apps/cover/substack-kit/COPY.md` asks new readers to add the sender to their contacts; Krish pastes it into Substack. content-engine's page tool now shows the email with pictures off (its walk log F66).

## 2026-10-05

- decision (Krish, 2026-10-05): "mindmakerlive.substack.com is now replaced with home.makeyourmindup.ai as the substack homepage. should I call it something different? if not, sub this out absolutely everywhere", and on "read" as the alternative: "there are loads of videos planned, is read still the right word?". The name stays "home". In `f09652a`, shipped once Substack served the new address: the cover's `substackUrl` and `feedUrl`, which carry the Subscribe button, the footer and platform links and the latest-pieces feed, and the Substack kit's settings links. NOW.md's open question about the address is closed.
- decision (Krish, 2026-10-05): "Let's just make follow the money permanently a monday thing, and swap it out." Then: "ok, make sure absolutely everywhere reflects this swap in scheduling, including the site, everywhere". follow.the.money is due on Mondays and under.the.hood on Wednesdays; mind.the.gap stays on Fridays and every section keeps its colour, sticker, promise and question. In `7733341`: the cover's copy and section order (`apps/cover/content/site.json`), the Substack kit, the brand kit rebuilt as v1.5, the media kit, the intake runner spec, the slate page and the kill list self-test. The live table changed with control-center migration `20261005170000`. The 2026-09-26 entries, the W38 run and its `mandates.json` keep the days they were written with.
- reconciled at `7733341`: NOW.md takes the schedule swap, brand kit v1.5 and the Substack paste for Krish, plus the cover's panel and subscribe-button changes of 2026-10-04 (`c068dd4` to `e06e8b9`), read from their commit messages. The rest of "Where it is right now" was not re-verified in this pass.
- moved from `NOW.md` on reconciliation, verbatim, to hold the file under 200 lines:

  - 2026-09-20 **The first slate exists, and the rules that picked it are in this
    repo rather than in a workflow that has to be re-run to be read.** 216
    candidates cleared the intake gates, 210 were scored, 81 cleared the 6.5 bar,
    and nine cards were published: one pick and two alternates for each of the
    three subchannels. 30 more rows say why the machine would not decide, 14 as
    named hand-offs and 16 as `claim_not_in_source`, a reason slug added the same
    day because that refusal recurred sixteen times and had no name. All 39 rows
    are in `public.suggestions` under `run_id = 'first-slate:2026-W38'`, every one
    on the `propose` rung. The selection is four scripts in
    `apps/machine/slate-page`, each reading a file and writing a file, so a stage
    can be re-run without the ones before it. Every rule is stated and travels
    with the row in `producer.selection_rules`. `engine/runs/2026-W38` keeps what
    the week was built from, and running the four stages against it reproduces
    the published page byte for byte until the rules changed on 2026-09-26.
    under.the.hood cleared its raised bar of 7.5 with 7.83, the closest call on
    the slate. `daf27e4`.

## 2026-09-26

- reconciled at `dcfb0213`: 34 non-steward commits since `68deb1ad`. The cover went live and its brand kit reached v1.4 in another session without a reconciliation, so NOW.md still described the Cannes funnel as live; it now records the cover, the Monday cadence and the rename.
- moved from `NOW.md` on reconciliation, verbatim, to hold the file under 200 lines. They keep the
  subchannel names they were written with (split.the.bill and lift.the.lid, renamed follow.the.money
  and under.the.hood by Krish on 2026-09-25):

  - 2026-09-20 **W38 was selected again over the enlarged pool and the slate did
    not move.** The 20 newsletters a dead Anthropic key had eaten were recovered
    that morning and produced 9 ideas, so the week was re-run against 219
    candidates instead of 216. Ten of the thirteen rows that arrived after the cut
    were duplicates of stories the pool already held, with the same figures already
    in the claim, which is the finding: the outage ate newsletters whose stories
    ran elsewhere too. One new candidate cleared the bar, `c0217`, the antitrust
    complaint filed on 18 September against Anthropic, OpenAI, SpaceXAI and Google
    over the slowdown agreement, and it ranks thirteenth of twenty-eight in
    split.the.bill at 7.34. Same three picks, same six alternates, same order, so
    no new rows were banked. The page gained a re-run line that says all of it,
    because a page that silently redraws the same cards reports nothing.
    `engine/runs/2026-W38/extend.py` is the stage that did it, with every gate
    decision and every score written out with its reason, and it is idempotent.
    `slate.first-run.json` and `selection.json` are committed so the two runs can
    be diffed rather than taken on trust.
  - 2026-09-19 **A card says which model produced it.** A run that spans a model
    switch has more than one author, and the first one did. `provenance.py` reads
    the run journal for labels and each transcript for the model that actually
    served it; each card carries "scored by X, checked by Y" and an unchecked one
    says so rather than leaving the reader to assume. The point is not the names:
    a ruling is evidence about the thing that made the suggestion, and the bank
    cannot tell you whether a producer improved if it does not know which
    producer it was. `a597669`, `e89699f`.
  - 2026-09-19 **Three subchannels, one vocabulary, and a rename that history
    survives.** Ruling (Krish): split.the.bill, mind.the.gap and lift.the.lid are
    the three main subchannels, reversing the 2026-09-18 retirement of
    lift.the.lid, which had never had a row. Three migrations, applied and read
    back: the subchannel rows with the boundary written into both contested
    mandates as a test on the question rather than the surface; `kind`, the
    holding lane and `format_aliases`; six foreign keys to
    `venture_formats(slug)` with `_was` columns, because Krish ruled the schema
    must let the past be compared with the present. A typo is refused by name.
    The 2026-09-17 calibration record was not edited; it gained a `superseded`
    key. `7c3f9af`.
  - 2026-09-19 **The table reads one way.** Retired rows shared `sort_order` 1
    and 2 with live ones, so an order by sort_order could show a retired brand as
    the hero. Retired rows moved to the 900 band. lift_the_lid's null `gear`
    became Gear A, because the voice doctrine settled that Gear B is a surface
    register (YouTube, TikTok) and not a format. `ca4fb20`.
  - 2026-09-19 **The intake runner is specified, and the ruling page has a
    home.** `engine/INTAKE_RUNNER_SPEC.md`: deterministic gates first, one
    batched model call against the mandates verbatim, fixed-template reasons,
    the anti-echo rule written into what the runner may read. `apps/machine/
    slate-page/`: the template Krish rules on, writing each verdict into the
    bank through his own Supabase connector and holding a local copy if that is
    not granted. `128893c`, `f3c8bfd`.

## 2026-09-20

- reconciled at `ac2668e2`: the Vercel Root Directory recommendation was withdrawn and NOW.md re-headed. No other non-steward commit since `daf27e47`.
- withdrawn: "set the Vercel Root Directory to `parked/cannes-2026`", which stood in NOW.md as a waiting-on-Krish action from 2026-09-19. Ruling (Krish, 2026-09-20): the Cannes funnel moves to the mm-ctrl app when ready, which `PARKED.md` had said all along. Pointing the publication repo's Vercel project at the parked folder would make a parked thing a first-class deploy target, have to be undone at migration, and hold `makeyourmindup.ai` on a Cannes funnel while the publication wants that domain. The urgency was also false: `makeyourmindup.ai` returns HTTP 200 and serves the funnel, and NOW.md itself said "a failed build never replaces a live one, so nothing has changed for a visitor" in the same paragraph the action line was read from.
- reconciled at `daf27e47`: three non-steward commits since `f3c8bfda`. The first slate was
  selected, banked and published, and the selection rules moved out of a workflow script into
  `apps/machine/slate-page` as four stages, with `engine/runs/2026-W38` keeping what the week
  was built from. `NOW.md` re-headed with two bullets, and its "Do not trust" line about
  `apps/machine/` corrected: the stages have been run once by hand, but nothing there is
  scheduled and no draft, derivative or send is built by it.
- moved from `NOW.md` on reconciliation, verbatim, to hold the file under 200 lines:

  - 2026-09-19 **The media kit stopped carrying two format tables.** One with
    two formats and one with three sat in the same section, and the older one
    had promoted split.the.bill's third question to its your.call question. One
    table now, taken from the live mandates.
  - 2026-09-19 **The canon landed in a repository for the first time.** Why: the
    fleet brief pointed five separate authorities at this repo, including
    `panel/PANEL.md` and `quality/panel/kill-list.v1.json`, and not one of them
    existed. The work had been done on 17 and 18 September and left in artifacts,
    which meant the publication's rubric, judges and kill list had no home a tool
    could read and no history anyone could diff.
  - 2026-09-19 **The Cannes funnel was parked** in `parked/cannes-2026/` with a
    marker saying why and where it is going. Why: it is finished, it is still
    deployed, and a repo named after the publication that contains only an
    unrelated funnel reads as the publication having no code.
  - 2026-09-17 **Krish voted a commissioning round and hand-tuned the weights**,
    recorded verbatim in `calibration/2026-09-17-commissioning-round-1.json`.
    Fifteen of twenty ideas judged, four excellent, two weak, and lift.the.lid
    took no excellent at all. He moved `fun` down from 3.0 to 2.5, `make` down
    from 2.0 to 1.5, and `number` up from 1.5 to 2.0. That file is the reason the
    rubric is a tested function and not a guess.


## 2026-09-19

Later the same day, reconciled at `f3c8bfda`: the three-subchannel ruling was
applied to Mindmaker OS as three migrations (subchannels and the question
boundary, identity and the alias ledger, six foreign keys with `_was` columns),
plus a fourth for ordering and gear. The intake runner was specified and the
ruling page template committed under `apps/machine/`. The branch was merged to
`main`; the Vercel Root Directory flip is still owed and production builds fail
until it is made.

The repository was reorganised from a Cannes Lions lead-capture funnel into the
publication's machine. The funnel moved to `parked/cannes-2026/` with a marker
recording why it is kept and where it is going. The publication canon, produced
on 17 and 18 September 2026 and held until now only as Claude artifacts, was
committed: the media kit, the panel and its roster, the commissioning rubric,
the kill list and its executable check, the step plan, the engine spec, the dry
run pitches, and Krish's recorded calibration from the commissioning bench.

Nothing about the live deployment changed. See `NOW.md` for the two ordered
steps that would change it.


## 2026-12-30

Moved out of `project-documentation/01_MEDIA_KIT.md`, where it contradicted the
reader Krish set on 26 November 2026. The September 2026 text was:

> One reader, written to directly: **a senior leader in a business doing roughly
> five to fifty million pounds who will not admit, to anyone, that they are not
> ready for what is happening.**
>
> Behind them, ranked: the curious professional keeping up without the jargon, the
> investor deciding what to fund and what to fix, the founder at a fork. Two were
> demoted on the record: content, media and publishing ranked fifth, and the
> builder wanting permission ranked last, which formally ends the audience that
> Built with AI served.

The same pass took "a prediction without a date" off the kit's allowed list and
the mind-change rate off its measures, because v5 ended predictions and calls on
25 November 2026.
