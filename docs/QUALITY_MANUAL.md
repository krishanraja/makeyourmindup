---
kill_list_scope: canon
---
# Quality manual

This repository makes makeyourmindup.ai, the public front of the publication, and holds the rules its editorial must follow. content-engine makes the pieces and stories; [growth-makeyourmindup](https://github.com/krishanraja/growth-makeyourmindup) posts them.
11 out of 10 means this: twenty people who work in the creative industries, shown the day's Edition and two rival newsletters with the names off, put ours first at least half the time, and ten real Editions in a row pass the layout audit on every phone size. Proposed on 24 December 2026; Krish has not ruled on it.
On 24 December 2026 every check here passes on a frozen Edition. No reader has been asked, no Brain Food email had been sent when that was last read (28 December), and the North Star number is at U4, a long way to go ([NOW.md](../NOW.md)).

## How to use this

Pick one part, from the top unless you have a reason. Read its entry. Follow [The loop](#the-loop). Change one thing, prove it with the part's check, then write the new result and its date back into the entry. If something got through, add a row to the misses table.

"Blocks the merge" means the check runs on every pull request, and the hourly stray guard merges nothing with a red check (`.github/workflows/stray-guard.yml`). Whether GitHub itself refuses a red merge is a setting: read live, in the repository's settings.

To judge a piece, a script or a story, go to [content-engine's quality manual](https://github.com/krishanraja/content-engine/blob/main/docs/QUALITY_MANUAL.md): they are made and judged there.

## The parts

### The front page and the pages under it

- **Bar.** On any phone from 320 pixels wide, and at 130% text, nothing overflows, no words run past their card and no text vanishes into its background. A button has at most two words and every picture slot has a picture (Krish, 2 December 2026: "buttons should never have 3 words, they sprawl to two lines on mobile"; "Everything must always have imagery even fallbacks").
- **Good.** The Edition of 26 November 2026, from the mock Krish approved: fifteen stories in six industries, each linked to its source (`apps/cover/content/edition-snapshot.json`).
- **Bad.** 4 December 2026: the first live reader quotes were four Korean comments, one person was quoted twice, and one story's source was named in Korean (5f1b48a). Krish ruled out news that is not in English that day.
- **Check.** Blocks the merge: `npm run check-reader` builds the site on a frozen Edition, with the longest text the site accepts, and starts the layout audit in a browser: five widths at two text sizes, every industry, the six industry pages, the archive and `/why`. `npm test` in `apps/cover` holds what an Edition must contain to be shown. Neither knows whether a story is worth reading. Run by hand: `node apps/cover/scripts/audit-layout.mjs https://www.makeyourmindup.ai`, which reads the live site on the day's own news.
- **Judge.** Readers in the creative industries who did not make it. Krish approves every visible change.
- **Last result.** 26 December 2026: passes on the frozen Edition in the new look, now also refusing text under 14 pixels or under 4.5 to 1 against its background. 24 December 2026: the audit passes on the frozen Edition. With the cream-on-cream words of 2 December put back, it fails and quotes them. Until that day it was run by hand and no pull request waited for it. Never measured with readers.
- **Raise it.** Save ten real Editions beside the frozen one, have `apps/cover/scripts/check-reader.mjs` serve them as its archive, and add their dated pages to the audit. Then show one Edition and two rivals, unnamed, to twenty readers.
- **Stop when.** Ten real Editions pass and readers put it first half the time. Do not restyle it before a reader has been asked. Krish set that aside once, on 26 December 2026, for the email box on the first screen, which he approved from a picture.

### Story cards on a phone

- **Bar.** A story opens as a card. A swipe up reads on, a swipe down closes it, and the page is exactly where it was. Each button says what it does, once.
- **Good.** The story card since 3 December 2026: it moves only from its handle, or when its words have no further to scroll (4b05682).
- **Bad.** 3 December 2026, Krish: "sweeping down a card makes the page scroll randomly". Closing a card ran the page from the top each time. The next day: "this card has two close buttons"; the dark one opened the sign-up (13e2eea).
- **Check.** Blocks the merge: `npm run check-reader` opens, swipes and closes a card with real touch input, and walks to the next story. It uses one phone size and Chromium. It does not try Safari, and it would not notice two buttons with the same name.
- **Judge.** Somebody using their own phone with one thumb. The maker already knows where to press.
- **Last result.** 24 December 2026: passes. With the scroll fault of 3 December put back, it fails: "closing a story moves the page".
- **Raise it.** Add the two-buttons case to `apps/cover/scripts/audit-layout.mjs`: no open card or panel may show the same button label twice. Then try one Edition on a borrowed iPhone, because this check never opens Safari and Krish's own phone is an Android.
- **Stop when.** Five people each read three stories on their own phones and nobody loses their place.

### The company pages

- **Bar.** A reader who lands on one company from a search can read every recent story that names it, see who else is in those stories, press a name and carry on, and reach the way to subscribe in one step. A story counts only when its own words name the company, so nobody meets a card and wonders why it is there. A company has a page only with three such stories. No words on it are written for the page: each was already in an edition.
- **Good.** Suno on 26 December 2026: six stories, each naming Suno, and each card saying who else is in it (`apps/cover/lib/companies.ts`).
- **Bad.** The first version, the same day, before it was shown to anyone. It cut a publisher's quote to the one sentence that named Google, and so turned a report of weakness into praise. It gave Warner Music Group a page on which no story named Warner. On a phone its lines ran behind other names, so Microsoft looked joined to Amazon. The first check then passed 120 nearly empty screens, because a stored answer from another feed had left the pages with nothing on them. The version that first went live asked the feed for every past edition again at each refresh, and dropped the companies from the sitemap, the industry pages and `llms.txt` when the feed was down. Both were repaired the same day.
- **Check.** Blocks the merge: `npm run check-companies` builds the site on twenty invented editions with the longest names, and looks at seven pages at six widths, two text sizes and both themes: nothing overflows, no two names touch, every word is at least 14 pixels and 4.5 to 1. Then it walks from one company to the next and back, and signs up against a stand-in: once for two quick presses, with the arrival's own tags kept and the reader's place not lost. Last, it ages everything the site has kept by two hours and starts it again: no older edition may be asked for, and with the feed down no page, nor the sitemap or `llms.txt`, may lose its companies. `npm test` in `apps/cover` holds which stories count, and that a feed that does not answer never changes a page (`apps/cover/tests/companies.test.ts`). None of it can tell whether a page is worth reading.
- **Judge.** A stranger who came from a search. Krish approves every visible change.
- **Last result.** 27 December 2026: passes on 120 screens in the new look, as it went live. Four faults put back one at a time each fail it. With 180 editions and the clocks shortened, 25 seconds of visits asked for no past edition again, where the version before asked 3,696 times. With the feed taken down, every page, the sitemap and `llms.txt` kept their companies. Eleven companies have a page. Never measured with readers.
- **Raise it.** Read four weeks of sign-ups counted under `company`. Then ask content-engine to send the companies in each technology and behaviour story, which are joined by their headlines today.
- **Stop when.** One in twenty readers who land on a company page goes on to a second one, and these pages bring sign-ups at least as often as the industry pages do. Both bars are proposed, and neither can be read yet: the counter does not say which page a visit was on.

### The measured numbers

- **Bar.** A reader who asks "how have media job adverts changed?" gets the answer in one plain sentence, sees how it has moved, and can read any date. Every number names its source, says what it leaves out, and never says why it moved. Every figure is put into its sentence by code, so none can go stale unseen. A number appears only when its producer's terms let us show it (content-engine keeps the list, in its hub-numbers file under config).
- **Good.** "10.7% of UK job adverts on Indeed mention AI. In the US it is 8.1%. A year earlier it was 6.3% and 4.3%." (30 November 2026, counted by Indeed Hiring Lab; the words are in `apps/cover/content/numbers.json`).
- **Bad.** The first draft, on 27 December 2026, before anyone saw it. It put "sport jobs" on the page about the business of sport, when Indeed's sport jobs are coaches and fitness instructors. It answered "how many media jobs?" with a very large 49, which is a share of an old level and not a count of jobs. It set two years of a survey side by side across a change of wording and said so on one page only. A separate reviewer found all three, and every check had passed.
- **Check.** Blocks the merge: `npm run check-companies` draws the numbers with the longest figures they could have, at every width, text size and theme, then reads them by slider, arrow key, mouse and thumb, in the table and with no script, scrolls over a chart without moving its date, finds the link to them in every page's foot, follows the way to subscribe from one, and takes the feed down to see that no page loses its numbers. `npm test` in `apps/cover` holds the sentences, the year earlier, the averages, the scale that starts at nought, which stories sit beside a number, and what a broken feed may do (`apps/cover/tests/numbers.test.ts`). Neither can tell whether a source's own figure is right, or whether a sentence means what its series counts: a person reads each definition in ai-observatory's external series file against the words.
- **Judge.** The source, whose page is linked from every number. Krish approves every visible change.
- **Last result.** 27 December 2026: passes on 240 screens. Never measured with readers.
- **Raise it.** Once the site can count sign-ups again, read four weeks of those from these pages. Then add the number readers of the industry pages ask for most, once its source's terms have been read. Before summer 2027, have content-engine read only the newest reading of each date: it stops at 20,000 stored readings, and if Indeed revises its whole history every week that is about six months away.
- **Stop when.** These pages bring sign-ups at least as often as the industry pages do. The bar is proposed, and cannot be read while readers subscribe on Substack's own page.

### The pictures of the week

- **Bar.** A reader sees what happened before reading a sentence: who the AI headlines name, what the tools they use cost, and how the shares of 24 creative companies moved, each one press away from the stories behind it. Every picture updates itself. Every number names who counted it, every price names its maker's page and the day it was read, and nothing says why a number moved. A picture whose source does not answer is left out, and the page stands without it.
- **Good.** "YouTube was in more AI headlines than OpenAI": 194 of the 1,077 different AI headlines our morning search found between 4 and 27 December 2026, with the busiest day and what the papers said that day (`apps/cover/lib/pictures.ts`; the words are in `apps/cover/content/pictures.json`).
- **Bad.** Krish on the site as it stood, 27 December 2026: "nowhere near insightful enough" and "its just text everywhere". The front page was then 0% pictures on a computer and 10% on a phone. The first draft of the headlines page listed the same 34 counts twice, one under the other.
- **Check.** Blocks the merge: `npm test` in `apps/cover` holds the counting, the bill, the share moves, which picture a story gets, and what a broken feed may do (`apps/cover/tests/pictures.test.ts`). No check in the merge draws these pictures in a browser yet: the frozen Edition has no headlines or prices in it.
- **Judge.** Readers who did not make it. Krish approves every visible change.
- **Last result.** 27 December 2026: 13 pages at five widths, in light and dark, with nothing cut off and no new words under 14 pixels or under 4.5 to 1. Run by hand on a local build. Never measured with readers.
- **Raise it.** Give `apps/cover/scripts/check-reader.mjs` a frozen set of headlines, prices and shares, so that the merge draws every picture. Then add the prices of the tools readers ask for and we cannot read yet: ChatGPT, Suno, Midjourney and Canva.
- **Stop when.** One reader in four presses a picture. The bar is proposed, and nothing counts those presses yet.

### Saves, and a Brain of the reader's own

- **Bar.** A reader keeps a story, a piece, a company or a number in one press, with no account, and finds it again on one page. A Save link in Brain Food lands with the save already made and an Undo. The saves stay in the reader's browser until they press the button that takes them to a Brain of their own, and that button is there only while the Brain takes readers. From then on nobody has to press anything: a company they kept brings its own new stories.
- **Good.** The company page for OpenAI, kept once, brings its five newest stories each time it is read (`apps/cover/lib/kept.ts`).
- **Bad.** The first draft, on 27 December 2026, showed the same studio photograph beside every number and every piece a reader had kept, so the page of saves could not be scanned. The save button on a phone had lost its border and said its hidden words aloud and on screen. A second reader then found that with more than twelve saves the button marked one set as taken and sent another.
- **Check.** Blocks the merge: `npm test` in `apps/cover` holds what may be saved, what a damaged store may do, what leaves with the reader and what a closed door does (`apps/cover/tests/saves.test.ts`). Run by hand: `node apps/cover/scripts/check-connections.mjs`, which walks the live addresses from the day's news to the reader's Brain and fails at the first gap. `.github/workflows/connections.yml` runs it every morning too, and it fails when one day's Edition is missing after nine in the morning in London; that rule blocks the merge through `apps/cover/tests/edition-fresh.test.ts`. Neither signs anybody up.
- **Judge.** A reader who comes back to something they kept. Krish approves every visible change.
- **Last result.** 28 December 2026: live on the site since 27 December, and every live address from the day's news to the reader's Brain answered (`check-connections.mjs`). CTRL, where the Brain is, shows what somebody saved and answers questions about it, and still takes only people it has invited, so the site offers no Brain yet. That button appears by itself within 15 minutes of CTRL saying in public that it takes readers. Before the release the whole way was walked on phone and computer, in light and dark, with a stand-in for the Brain. No real reader has been through it.
- **Raise it.** After four weeks, read how many saves were made and how many were taken to a Brain. If fewer than one in twenty were, change where the button stands before changing its words.
- **Stop when.** One reader in ten who saves something takes it to a Brain. The bar is proposed.

### A reader's own answers

- **Bar.** A reader can answer a story's question in one line, in under a minute, with no account. Their words never leave their browser. When a later story asks something close, their own line comes back under it, once a page, and they say whether it still holds. The site never says who is right. Everything they kept is on one page they can copy or empty.
- **Good.** "Who decides how much human input a song needs to count as human-made?" on 8 December 2026 comes back under "How will YouTube verify how much human input a song actually contains?" on 16 December (`apps/cover/lib/threads.ts`).
- **Bad.** The first draft, on 27 December 2026, brought the same line back under several stories on one page. It also told readers that nobody else could see an answer, which is untrue on a shared computer. The second draft, the same day, kept a line under the wrong question when a reader pressed "Next story" in the phone's story card, and its check could not see the site's own counter, so it could not have caught words leaking into it. Both were found by a separate reviewer before anything went live. The third draft's boxes arrived a moment after the page and pushed the stories down, so a tap on a story's row could stop 64 pixels short of it.
- **Check.** Blocks the merge: `npm run check-companies` has a reader answer, meet the answer again, change their mind, read it all back and empty it, moves on in the phone's story card with a line half written, refuses to store and refuses to copy, holds the boxes back and lets no story move when they arrive, looks at the screens at every width, and fails if anything typed leaves the browser, the site's own counter included, or if the boxes are still there eight days after a Brain Food. `npm test` in `apps/cover` holds which question comes back and what a damaged store may do (`apps/cover/tests/own-answers.test.ts`). No check can tell whether two questions really are close: the lines in `apps/cover/lib/threads.ts` were set by a person reading every pair.
- **Judge.** A reader who answered a week ago. Krish approves every visible change.
- **Last result.** 27 December 2026: passes on 168 screens. Of the 169 questions asked from 1 to 26 December, 23 have come back in a later story, and all 31 pairs make sense when read. Switched off, and never tried by a reader.
- **Raise it.** After eight weeks of being on, read a new month of pairs, count the ones that make no sense, and move the lines.
- **Stop when.** One in ten readers who answer once answers again in a later week. The bar is proposed, and cannot be read yet: the counter counts answers kept, not who kept them.

### The sign-up

- **Bar.** From any screen one press opens Substack's own email box, or Substack's own page. This site never sees an address and never tells anyone they are in: only Substack does. The plain link works with scripts off.
- **Good.** `/subscribe` and the Instagram link answer at once with a plain page and one link to Substack, with no script and no news feed to wait for (`apps/cover/lib/signup-html.ts`).
- **Bad.** 1 December 2026: any answer from Substack was read as success, so a refused address was thanked (2a903fb). The same day Krish ruled on the old form: "the Subscribe experience is awful and glitchy" (1fa2ab0).
- **Check.** Blocks the merge: `npm run check-reader` presses every way to subscribe on a phone and a desktop, then with scripts off: nothing of Substack's loads before the press, the page's tags go with the reader, and the box shows the whole email row and its terms. Substack is a stand-in. `npm test` in `apps/cover` holds that the old address route keeps and sends nothing (`apps/cover/tests/subscribe.test.ts`, `apps/cover/tests/signup-page.test.ts`). `apps/cover/scripts/check-signup-box.mjs` measures Substack's real form every morning. None of it proves that a real address reaches the list.
- **Judge.** Substack's subscriber list, read after a real sign-up from an inbox the maker does not control.
- **Last result.** 27 December 2026: failed. An address sent from the site's own form never reached Substack's subscriber list, while the reader was told they were in, and Substack's welcome redirect turned out to prove nothing. Every way to subscribe now links to Substack's own page, one step more, and the site takes no address. `npm run check-reader` holds that every link lands there with its tags, with scripts on and off. The same day one test address went from a program to the route Substack's own page uses: a bare redirect, no email, and Krish did not find it on the list. With no address in it, that request gets an honest refusal when it carries a browser's headers and a false welcome when it does not. So never send a sign-up from our server, and never dress the server up as a browser. Substack's own embedded form does work: a fresh address entered there got the welcome email the same day. A form returns only when an address it sent has been sent Substack's welcome email. Substack's own form is built into every place that says Subscribe, switched on by Krish's yes of 27 December 2026: `box.on` in `apps/cover/content/site.json` (`apps/cover/components/SubstackBox.tsx`). Pressed, it opens there, one step fewer; its new tab carries the address on, so it is typed once (read with invented answers, nothing sent). `npm run check-reader` walks whichever way the switch stands, and `apps/cover/scripts/check-signup-box.mjs` measures the live form every morning, because the site shows only one strip of it.
- **Raise it.** Sign up once from a real phone through the Instagram link, confirm it, and write the date here. Then read a week of new subscribers by source in Substack beside the visits in `npm run tally`, and fix the door with the most visits for the fewest subscribers. The site itself has counted no sign-up since 27 December 2026.
- **Stop when.** One real sign-up through each door has reached the list. After that, change it only for a measured loss.

### What the site promises about Brain Food

- **Bar.** The site names Saturday only while a Brain Food went out in the last seven days, and says nothing it cannot prove. Not knowing counts as no.
- **Good.** One rule in `apps/cover/lib/sending.ts` answers every page, the send gate and `/.well-known/publication.json`, which other sites read.
- **Bad.** Found 21 December 2026: every accepted sign-up was promised an email on Saturday, and none had ever been sent (12945d2).
- **Check.** Blocks the merge: `npm test` in `apps/cover` runs `apps/cover/tests/send-gate.test.ts` and `apps/cover/tests/promise.test.ts`. The `brain-food-sent` job also holds a pull request that builds a new reader feature until one is sent. Substack's own welcome email and About page make the same promise and no test reads them live.
- **Judge.** Substack's public archive.
- **Last result.** 28 December 2026, read live: no Brain Food in Substack's archive yet, so the site names no day (`/.well-known/publication.json` says `sending` false).
- **Raise it.** Send the first one. Growth's readiness checks and Krish's approval come first. The gate then opens without a change here.
- **Stop when.** Four Saturdays in a row have gone out.

### The paid plans and the members page

- **Bar.** Everything a plan promises exists, and a paying reader can reach it without asking. No price appears here: Substack holds the price.
- **Good.** Ten diagrams from four pieces sit behind the members code, each labelled with its printed title (`apps/cover/content/members.json`).
- **Bad.** 8 December 2026: the members page sent a reader to the welcome email for the code, and the email told them to reply for it (72632e5).
- **Check.** Blocks the merge: `npm test` in `apps/cover` runs `apps/cover/tests/paid-promise.test.ts` and `apps/cover/tests/members.test.ts`: the plans, the members page and the media kit make the same promise, every listed file exists, and the site's one way to the plans (`/go/upgrade`, from the Brain Food sheets, the end of the Edition and the members page) points at Substack's plans page. They cannot tell that a promised thing exists.
- **Judge.** A paying member who has never been told how it works.
- **Last result.** 24 December 2026: passes, while two perks on the plans do not exist: the audio editions and the monthly live session ([SETTINGS.md](../apps/cover/substack-kit/SETTINGS.md), section 11). The newest file is from 13 November. Whether the live page is open: read live, at makeyourmindup.ai/members.
- **Raise it.** Settle section 11, which is Krish's: take the two perks off, or make them. Taking them off reverses his ruling of 19 November and may lose a paying reader; the seven-day test for that is written there. Then add the files of the next piece on the day it is published.
- **Stop when.** Every promised perk has been used once by a member.

### Copies for search and assistants

- **Bar.** A machine reads the same words as a person, in the same order, and each page's share card shows that page's own headline.
- **Good.** Every page in the sitemap has a plain-text copy at its own address with `.md` on the end, made from the page itself (3a91d30, `apps/cover/lib/markdown.ts`).
- **Bad.** 3 December 2026: the dated page showed our own piece as a headline over a stock photograph, with no summary (e829059). Krish: "so the mobile experience is just a headline, with an abstract question and some youtube comments?"
- **Check.** Blocks the merge: `npm test` in `apps/cover` runs `apps/cover/tests/discovery.test.ts` and `apps/cover/tests/share-card.test.ts`. The `cover` job then compares every copy with its built page (`apps/cover/scripts/check-mirrors.mts`). None of it shows that anybody arrives this way.
- **Judge.** An assistant with no other knowledge of the site, asked what the publication is and who it is for.
- **Last result.** 24 December 2026: the tests pass, and every page matches its copy. 26 December 2026: an answer page (`/answers/<slug>`) passes the same comparison and the layout audit, tried with an invented piece that was then removed; no real one exists yet. Visits by assistants: never measured here; the count goes to Control Center once its setting is on (read live, in Vercel).
- **Raise it.** Read a month of those visits. Then rewrite the opening lines of the page they fetch most.
- **Stop when.** It passes. This needs no polish.

### The kill list

- **Bar.** Nothing public carries a dash the rules ban, a retired name, Krish's name, a product inside a piece, corporate filler or a closing moral. A clean piece passes in silence. Set by Krish in the media kit ([01_MEDIA_KIT.md](../project-documentation/01_MEDIA_KIT.md), "The kill list").
- **Good.** The ruling of 28 October 2026, "Remember, no content refers to Krish, ever", was a rule with its own bad and clean cases the next day (dfc9b75).
- **Bad.** 2 December 2026: the kill list was green while the site was full of knowing phrases Krish ruled out that day as "arrogant quips". They were rewritten by hand (2cf6464).
- **Check.** Blocks the merge: `npm test` proves each rule in both directions, and the `cover` job's lint step holds the site's own words to all of them. `npm run gate:canon` looks for banned dashes only, in this repository's rules and documents, because they have to name what they forbid. All of it matches words and patterns, so it cannot hear tone.
- **Judge.** Krish, for tone.
- **Last result.** 24 December 2026: the 19 self-tests pass, the site's words pass every rule, and the 13 documents `gate:canon` reads hold no banned dash. content-engine runs the same rules file from a pinned copy.
- **Raise it.** When Krish next refuses a line, add the exact words to `scripts/qa/kill-list-self-test.mjs` as a bad case, with the rewrite beside it as a clean one. Then the rule. content-engine needs its copy refreshed after any change.
- **Stop when.** A month passes with no line refused. Never add a rule without a real refused line behind it.

### The words and pictures on Substack

- **Bar.** The About page, the welcome emails and the plan benefits say what the site says, with no person named and no retired name.
- **Good.** The plain About page approved on 2 December 2026 (`apps/cover/substack-kit/COPY.md`).
- **Bad.** On 25 September 2026 the live description still read "Build your edge in the AI era.", which our own kill list refuses (`apps/cover/substack-kit/README.md`).
- **Check.** Blocks the merge: `npm test` in `apps/cover` runs `apps/cover/tests/promise.test.ts` and `apps/cover/tests/paid-promise.test.ts` on the words to paste. Nothing here can read what Substack shows: it has no API.
- **Judge.** A test email opened in an inbox, and the live About page.
- **Last result.** 21 December 2026, read live: the description and About page carry the approved words, and the publication's title still named Krish. 28 December 2026, read live: the new look is on, with all 51 covers on the right posts and no post's title, date, address or word count changed. No row of the [settings checklist](../apps/cover/substack-kit/SETTINGS.md) has a read-back.
- **Raise it.** Do rows 3 and 4 first: a paying reader needs the code. Write the date and what you saw in the row.
- **Stop when.** Every row has a dated read-back.

### The brand kit

- **Bar.** One download holds every mark, font and picture, byte for byte the same as Drive's Channel art. It draws nothing of its own.
- **Good.** Since 3 December 2026 every mark has a version for dark and for light ([brand-kit/README.md](../brand-kit/README.md)).
- **Bad.** 26 November 2026: the kit drew its own profile pictures and broke three rulings Krish had made the day before, among them banners with text ([LOG.md](history/LOG.md)).
- **Check.** Run by hand: `python scripts/brand-kit-v5/build.py --content-engine <checkout>`. It stops if a carried file differs from `scripts/brand-kit-v5/carried.json`, if a pair of colours cannot be read, or if words run off a page of the brand book. Nothing notices when Drive changes and the kit does not.
- **Judge.** Krish, who said "put everything live" on 28 December 2026.
- **Last result.** 28 December 2026: rebuilt in the News Bill look, with the live Substack pictures and 40 of its 51 covers. A reader who had not made it checked it the same day, gave it 88 out of 100, and would give 93 once the rights list was complete. That list, the headline rule and the size of the small links were then corrected. No page or cover has been built from it by a new maker yet.
- **Raise it.** Have somebody who did not make it build one page and one cover from it, and fix what stops them.
- **Stop when.** It matches Drive.

## The loop

1. Read the part's entry, then [NOW.md](../NOW.md) and the rules in [AGENTS.md](../AGENTS.md). For the site, [apps/cover/README.md](../apps/cover/README.md) says how to build and check it.
2. Run the part's check and write down what it says before you change anything.
3. Change one thing. If Krish's words started it, put a `Ruling (Krish, YYYY-MM-DD):` line in the commit.
4. For the site, run `npm run check-reader` and look at it yourself on a phone width.
5. Prove a new check by planting the fault it is for. If it stays green, it checks nothing.
6. Update the entry's Last result, and Bad or the misses table if something got through. Then write the closeout note in `now-notes/`.
7. A merge that touches `apps/cover` puts the site live. Read the page afterwards.

## Focus on

- Sending the first Brain Food. None had gone out by 28 December 2026, and until one does the reader features named in `apps/cover/lib/send-gate.ts` cannot merge ([NOW.md](../NOW.md)).
- Asking readers. This manual holds no reading from one.
- The two paid perks that do not exist ([SETTINGS.md](../apps/cover/substack-kit/SETTINGS.md), section 11).
- One real sign-up through each door, seen to arrive.
- Recording Krish's keep or refuse on finished pieces beside a judge's score. The only votes on record are from one day, 17 September 2026 (`calibration/2026-09-17-commissioning-round-1.json`).

## Avoid

- Quips, and phrases that show off (Krish, 2 December 2026, 2cf6464).
- Predictions and scored calls: built, then removed (8120c0d, 98fb2c4). Krish, 18 November 2026: "i have abandoned the prediction format, it feels lame".
- Furniture on the front page. The dateline, the lines under the sign-up button and the share prices were each added and taken off (51fccc8, c068dd4, 4b05682).
- Italics, on any page (Krish, 1 December 2026, 959897b).
- Running a check by hand and calling it a gate. The layout audit and the sign-up check existed before 24 December 2026 and no pull request waited for them.
- Restating another repository's rule. Until 24 December 2026 `panel/PANEL.md` gave a pass rule that content-engine had replaced on 2 December.

## Misses that became checks

| Date | What got through | What stops it now |
|---|---|---|
| 1 Dec 2026 | A refused address was told it was in (2a903fb) | `apps/cover/tests/subscribe.test.ts` |
| 2 Dec 2026 | Cream words on cream on the shares page (419ecfc) | The contrast check in `npm run check-reader` |
| 2 Dec 2026 | Knowing phrases across the site (2cf6464) | no check yet |
| 3 Dec 2026 | Closing a story moved the page (4b05682) | The touch check in `npm run check-reader` |
| 4 Dec 2026 | Korean quotes, and one person quoted twice (5f1b48a) | `apps/cover/tests/voices.test.ts` |
| 4 Dec 2026 | Two Close buttons on one card (13e2eea) | no check yet |
| 8 Dec 2026 | The site's own tests ran in no workflow ([LOG.md](history/LOG.md)) | The `cover` job in `.github/workflows/check.yml` |
| 9 Dec 2026 | A desktop reader saw no sign-up form (3d8e94b) | The sign-up walk in `npm run check-reader` |
| 21 Dec 2026 | A promise of a Saturday email that was not going out (12945d2) | `apps/cover/tests/subscribe.test.ts` |
| 22 Dec 2026 | The stray guard had merged #72 on 29 November with a red check (2e3ddeb) | `tests/test_stray_guard.py` |
| 24 Dec 2026 | The two browser checks ran only when somebody remembered | The `reader` job in `.github/workflows/check.yml` |
| 24 Dec 2026 | `panel/PANEL.md` described another repository's old rule | no check yet |

## Open

- **The ten judges.** [panel/PANEL.md](../panel/PANEL.md) sets the bar for a finished piece: every judge at least 7.5, a mean of 8.4, no veto. No program runs them, here or in content-engine, which uses its own judges. Krish's move: have content-engine run the ten, which costs model calls on every piece, or retire the roster in favour of the judges that already run.
- **Whether a judge agrees with Krish.** Not measurable from fifteen votes on ideas. It needs his keep or refuse on about thirty finished pieces. His move.
- **The 11 out of 10 test.** Proposed, not ruled. His move.
- **Real phones.** The browser checks use Chromium. Nothing here has been read on Safari. Any session with an iPhone.
- **The reader rows.** Who arrives, reads and signs up is counted on the site, and this repository holds no reading later than 8 December 2026 ([LOG.md](history/LOG.md)). Any session with the key.
