---
kill_list_scope: canon
---
# The Substack look: what to press, in order

**Done on 28 December 2026.** Krish's Cowork session made the changes, and the live pages were read the same day: all 51
covers are the ones drawn here, each on its own post, and the masthead, fonts, welcome picture, email banner and section
pictures match. Four things differ from the steps below. Both fonts are set under Home, Fonts, not on the Post page.
Rounding is called Corners. A section's logo is called Section artwork. There is no box for a description of the welcome
picture. Saving a cover also filled in the social title of 15 older posts with the post's own title, so check it if one of
those posts is ever renamed. The steps stay here for the next change.

Written on 27 December 2026. It makes home.makeyourmindup.ai match makeyourmindup.ai: a yellow masthead, Anton
headlines, square covers in flat colour, and every cover drawn for the shape Substack really shows. Nothing here
changes itself. Krish makes each change. It stands in for "The images" and "Colours" in `README.md` once it is done.

The settings below were read from Substack's own page code, not from a signed-in screen, so a label may sit in a
slightly different place. Two marked "not seen" were not in the code a reader's page loads.

The pictures are drawn by two scripts and are not kept in this folder:

```
npx tsx substack-kit/look/make.mjs <folder>     the 51 covers, in batch-1, batch-2 and batch-3
npx tsx substack-kit/look/brand.mjs <folder>    the logo, wordmark, welcome picture, banner, share picture, section marks
```

## Part 1: the site itself (17 steps; three say "leave as it is")

Open the website editor: `https://home.makeyourmindup.ai/publish/website-editor/home`. Press Save after each group.

**Header**

1. Header, Images, Logo: upload `brand/square-logo.png`. A black split circle on yellow. It is also the small picture
   beside every post in the Substack app.
2. Header, Images, Wordmark: upload `brand/wordmark-wide.png`. The name in black, no background.
3. The same place, Size: move the slider from 29 to 40 (press the right arrow key 11 times). The name goes from about 150 to
   about 360 wide on a computer. A phone keeps its own small size.
4. Header, Display, Layout: leave as it is (name on the left, menu beside it).
5. Header, Display, Navigation: change Button to **Text**. The menu becomes plain words with a line under the open page.
   This one matters: Substack fades the words inside buttons, and on yellow they become too faint to read.
6. Header, Colors, Background: `#FFD84D`. The masthead turns yellow.

**Home page, Design**

7. Colors, Background: leave at `#0C1512`. Accent: leave at `#7EF0C0`. Footer: leave at `#0C1512`.
8. Typography, Post titles: **Anton**. Every headline changes from Playfair Display to the main site's headline font.
9. Typography, Section titles: **Anton**. "Recent posts" and "Most Popular" match.
10. Images, Cropping: **Center**. It is already on Center. The covers are drawn for it, so never use Smart.
11. Images, Rounding: change Large to **None**. The covers get square corners.

**Home page, the posts**

12. The top of the page (one large post, four small): leave as it is.
13. The "Recent posts" block, Rows: change 1 to **3**. Twelve covers show in place of four.

**Post page**

14. Post page, Typography, Body (not seen): **Zilla Slab**. It is the closest Substack offers to the main site's Epunda
    Slab: the same width, the same old-style numbers. Roboto Slab is wider and squarer.

**Footer**

15. Footer, Social Media Links: YouTube `@makeyourmind-up`, Instagram `@makeyourmind.up`, and clear LinkedIn, which
    today opens a personal profile. Leave the rest. Leave Publication banner on Hidden: on a phone it runs the name into
    both edges of the screen.

**Welcome page**

16. Welcome page, Image: upload `brand/welcome.png`. A yellow poster with the name and three real covers. Keep the
    background at `#0C1512`: on any light colour Substack makes the small print too faint to read.

**Sections**

17. Settings, Sections, then the logo of each: follow.the.money `brand/section-follow-the-money.png`, under.the.hood
    `brand/section-under-the-hood.png`, mind.the.gap `brand/section-mind-the-gap.png`. They replace the green coins and
    the other two toy icons. Each has the same edge its covers have: a torn receipt, a lifted lid, a platform gap.

## Part 2: the email (1 step)

18. Settings, Emails, Email header & footer, banner: upload `brand/email-banner.png` (2200 x 440). Substack keeps email
    white and sets email headlines in its own font, so the banner is the part of the look that reaches the inbox.

`brand/share.png` (2400 x 1260) has no site-wide setting. Use it in a post's Social preview when that post has no cover.

## Part 3: the covers (51, in three sittings)

For each post: open it, Edit, Settings, Social preview, Upload New, choose the file, then Update. Do not send the post
again by email. If a video post still shows the old picture, change the video's own thumbnail too: the seven newest
videos have a second picture there. The first number of each file is the post's place in the archive, newest first.

Do these before or straight after Part 1. The old covers are drawn for a wider shape and stay cut at both sides.

### Batch 1: the five at the top of the home page

| File | Post | Video |
|---|---|---|
| `01-ranked-by-ai-use-they-gamed-it.png` | [Meta staff were ranked by AI use. They gamed it.](https://home.makeyourmindup.ai/p/meta-staff-were-ranked-by-ai-use) | yes |
| `02-ai-music-or-human-music.png` | [A Reiki master wrote a UK number two, and it's both AI and human](https://home.makeyourmindup.ai/p/a-reiki-master-wrote-a-uk-number) | yes |
| `03-disney-eats-the-scraps-of-bankrupt-chara.png` | [Why is Disney eating the scraps of bankrupt Character.AI?](https://home.makeyourmindup.ai/p/why-is-disney-eating-the-scraps-of) | yes |
| `04-why-every-country-wants-its-own-ai.png` | [Why every country wants its own AI, and what that means for your business](https://home.makeyourmindup.ai/p/why-every-country-wants-its-own-ai) | yes |
| `05-ai-used-to-reply-now-it-acts.png` | [AI used to reply. Now it acts first. Claude Duet is the start.](https://home.makeyourmindup.ai/p/ai-used-to-reply-now-it-acts-first) | yes |

### Batch 2: nineteen more

The first twelve fill "Recent posts" on the home page. Then the last three of October 2026, and four older posts that
Substack also sends to the home page.

| File | Post | Video |
|---|---|---|
| `06-claude-is-eating-its-own-humans-jobs.png` | [Claude's AI is eating the jobs of its own humans. What does that signal for the rest of us?](https://home.makeyourmindup.ai/p/claudes-ai-is-eating-the-jobs-of) | yes |
| `07-can-muse-or-grok-run-my-life.png` | [Can Meta’s Muse or Grok Bot run my life? I tested both.](https://home.makeyourmindup.ai/p/can-metas-muse-or-grok-bot-run-my) | yes |
| `08-claude-gemini-and-chatgpt-s-mad-q4-race.png` | [VIDEO: Unpacking Claude, Gemini and ChatGPT’s mad Q4 race to lock your business budget in.](https://home.makeyourmindup.ai/p/video-unpacking-claude-gemini-and) | yes |
| `09-what-will-ai-cost-next.png` | [Why Google, OpenAI and Anthropic keep changing AI prices](https://home.makeyourmindup.ai/p/why-google-openai-and-anthropic-keep) |  |
| `10-does-the-new-ai-model-name-matter.png` | [VIDEO: Does the new AI model name actually matter?](https://home.makeyourmindup.ai/p/video-so-many-new-ai-models-from) | yes |
| `11-new-claude-new-chatgpt-does-it-matter.png` | [Why Claude and ChatGPT model launches keep speeding up, and why it doesn’t matter as much as you think.](https://home.makeyourmindup.ai/p/why-claude-and-chatgpt-model-launches) |  |
| `12-muse-s-real-rival-siri.png` | [VIDEO: We unpack Meta's Muse and look at why it’s on par with Siri but for OPPOSITE reasons!](https://home.makeyourmindup.ai/p/video-we-unpack-metas-muse-and-look) | yes |
| `13-amazon-locked-muse-out-walmart-didn-t.png` | [Meta’s Muse AI, reviewed. Amazon already locked it out, and Walmart let it right in.](https://home.makeyourmindup.ai/p/amazon-locked-metas-new-ai-out-walmart) |  |
| `14-the-ai-music-licensing-wars.png` | [VIDEO: Teardown of the AI generated music licensing wars!](https://home.makeyourmindup.ai/p/video-teardown-of-the-ai-generated) | yes |
| `15-a-fan-s-ai-song-who-gets-paid.png` | [Warner sued Suno, and now it’s taking a cut. Who else is going to get paid?](https://home.makeyourmindup.ai/p/warner-sued-suno-now-it-takes-a-cut) |  |
| `16-higgsfield-the-1bn-ai-video-machine.png` | [VIDEO: Higgsfield, the $1bn AI video machine deconstructed.](https://home.makeyourmindup.ai/p/higgsfield-taken-apart-the-1bn-ai-a72) | yes |
| `17-higgsfield-taken-apart.png` | [Higgsfield, taken apart: the $1bn AI video machine](https://home.makeyourmindup.ai/p/higgsfield-taken-apart-the-1bn-ai) |  |
| `18-welcome-to-my-new-ai-media-channel.png` | [Welcome to my new AI media channel - which will help you make your mind up and build incredible things with AI.](https://home.makeyourmindup.ai/p/welcome-to-my-new-ai-media-channel) |  |
| `19-same-ai-agent-opposite-answers.png` | [VIDEO: I break down the AI battle between Meta, Shopify and Amazon.](https://home.makeyourmindup.ai/p/muse-dot-and-the-next-wave-of-agents-c47) | yes |
| `20-ai-does-your-shopping-who-gets-paid.png` | [Muse, Dot and the next wave of agents are now going shopping. When an AI agent does your shopping, who actually gets paid?](https://home.makeyourmindup.ai/p/muse-dot-and-the-next-wave-of-agents) |  |
| `21-learnings-from-an-ai-chief-of-staff.png` | [Learnings from an AI Chief of Staff: "I plan better than humans, but I never check whether what I did actually worked."](https://home.makeyourmindup.ai/p/learnings-from-an-ai-agent-i-plan-better-than-humans-but-i-never-check-whether-what-i-did-actually-w) |  |
| `22-the-hidden-economics-of-llms.png` | [The Hidden Economics of LLMs](https://home.makeyourmindup.ai/p/the-hidden-economics-of-llms) |  |
| `23-plug-play-ai-is-a-myth.png` | [Plug & Play AI is a myth. Here's why.](https://home.makeyourmindup.ai/p/plug-play-ai-is-a-myth-here-s-why) |  |
| `31-the-delegation-paradox.png` | [The Delegation Paradox: Why AI Literacy Is Your New Leadership Skill](https://home.makeyourmindup.ai/p/the-delegation-paradox-why-ai-literacy-is-your-new-leadership-skill) |  |

### Batch 3: the other twenty-seven, 2025 to early 2026

| File | Post | Video |
|---|---|---|
| `24-23-bugs-confessions-of-your-ai-coworker.png` | [Confessions of Your AI Coworker: What 23 Bugs Taught Me About Working With Humans](https://home.makeyourmindup.ai/p/confessions-of-your-ai-coworker-what-23-bugs-taught-me-about-working-with-humans) |  |
| `25-your-software-is-learning-you.png` | [Business Leaders: Your Software is Learning You (And You're Not Ready)](https://home.makeyourmindup.ai/p/business-leaders-your-software-is-learning-you-and-you-re-not-ready) |  |
| `26-ai-literacy-is-the-5-5t-question.png` | [AI Literacy is the $5.5T Question: whose problem is it anyway?](https://home.makeyourmindup.ai/p/ai-literacy-is-the-5-5t-question-whose-problem-is-it-anyway) |  |
| `27-agentic-browsers-v5-of-the-internet.png` | [Agentic Browsers: v5 of the internet, and a new era for the open web](https://home.makeyourmindup.ai/p/agentic-browsers-v5-of-the-internet-and-a-new-era-for-the-open-web) |  |
| `28-wtf-is-multimodal-data.png` | [WTF is "Multimodal Data"?](https://home.makeyourmindup.ai/p/wtf-is-multimodal-data) |  |
| `29-martech-cx-data-identity-and-commerce.png` | [30 Predictions for Martech, CX, Data, Identity, Commerce](https://home.makeyourmindup.ai/p/30-predictions-for-martech-cx-data-identity-commerce) |  |
| `30-10-ai-habits-that-transform-your-work.png` | [10 AI Habits That Transform Your Work (And Your Brain)](https://home.makeyourmindup.ai/p/10-ai-habits-that-transform-your-work-and-your-brain) |  |
| `32-the-publisher-s-dilemma.png` | [Part 1: The Publisher's Dilemma: Understanding the Structural Shift in Digital Media Monetization](https://home.makeyourmindup.ai/p/part-1-the-publisher-s-dilemma-understanding-the-structural-shift-in-digital-media-monetization) |  |
| `33-a-free-template-10m-while-you-sleep.png` | [Did you fall for a free N8N 'Agent' template thinking it would make you $10M while you sleep? Here's the REAL booster pack you need.](https://home.makeyourmindup.ai/p/did-you-fall-for-a-free-n8n-agent-template-thinking-it-would-make-you-10m-while-you-sleep-here-s-the) |  |
| `34-what-does-working-alongside-ai-mean.png` | [What does it actually mean to work alongside AI? Is it just prompting?](https://home.makeyourmindup.ai/p/what-does-it-actually-mean-to-work-alongside-ai-is-it-just-prompting-6934) |  |
| `35-leaders-vs-their-own-wishful-thinking.png` | [The real labour fight of the next five years isn’t man VS machine. It’s leaders VS their own wishful thinking.](https://home.makeyourmindup.ai/p/the-real-labour-fight-of-the-next-five-years-isn-t-man-versus-machine-it-s-leaders-versus-their-own) |  |
| `36-the-future-of-work-two-worlds.png` | [The future of work: how agentic AI will create two worlds that look nothing like the current one.](https://home.makeyourmindup.ai/p/the-100m-talent-paradox-how-agentic-ai-will-create-two-worlds-of-work-that-look-nothing-like-the-cur) |  |
| `37-the-publisher-strikes-back.png` | [The publisher strikes back: how Cloudflare just changed the game.](https://home.makeyourmindup.ai/p/the-publisher-strikes-back-how-cloudflare-just-changed-the-game) |  |
| `38-synthetic-data-new-hype-or-new-tool.png` | [Synthetic data: new hype or new tool?](https://home.makeyourmindup.ai/p/synthetic-data-new-hype-or-new-tool) |  |
| `39-ai-agent-mythbuster.png` | [AI Agent Mythbuster](https://home.makeyourmindup.ai/p/ai-agent-mythbuster) |  |
| `40-you-re-the-cro-of-you.png` | [AI for fractional workers = you're the CRO of YOU.](https://home.makeyourmindup.ai/p/fractional-thinking-you-re-the-cro-of-you) |  |
| `41-another-step-to-replacing-people.png` | [Proactivity in AI agents: another step to replacing people?](https://home.makeyourmindup.ai/p/proactivity-in-ai-agents-does-that-mean-we-re-all-out-of-jobs) |  |
| `42-fewer-data-sausages-more-home-grown-prod.png` | [The future of data in media publishing: fewer processed data-sausages, and more home grown produce.](https://home.makeyourmindup.ai/p/first-party-data-is-alive) |  |
| `43-a-stern-word-with-my-ai-agent.png` | [Yesterday I had to have a stern word with my AI agent.](https://home.makeyourmindup.ai/p/building-a-website-with-my-ai-agent-is-like-performance-managing-a-graduate) |  |
| `44-agents-everywhere.png` | [Agents, everywhere. This is the week it truly goes gangbusters.](https://home.makeyourmindup.ai/p/agents-everywhere-this-is-the-week-it-begins) |  |
| `45-which-of-your-skills-stay-useful.png` | [Only 20% of your current skills will be useful soon. Figure out which - here is step 1.](https://home.makeyourmindup.ai/p/only-20-of-your-current-skills-will-be-useful-soon-figure-out-which-here-is-step-1) |  |
| `46-write-more-shape-collective-intelligence.png` | [Write more - it'll shape collective intelligence in the future.](https://home.makeyourmindup.ai/p/read-more-think-more-write-more) |  |
| `47-the-tech-oligopoly-is-over.png` | [The Tech Oligopoly Is Over. We have a generational chance to not let AI become the next one in media.](https://home.makeyourmindup.ai/p/the-tech-oligopoly-is-over-we-have-a-generational-chance-to-not-let-ai-become-the-next-one-in-media) |  |
| `48-ai-hype-gives-me-prog-ja-vu.png` | [The AI = automation hype cycle is coming, and it gives me prog jà vu](https://home.makeyourmindup.ai/p/prog-ja-vu) |  |
| `49-1st-party-data-is-dead.png` | ["1st party data is dead, we'll use AI instead."](https://home.makeyourmindup.ai/p/firstpartydata) |  |
| `50-opening-the-gateways-to-data.png` | [Published 2017: Opening the gateways to data](https://home.makeyourmindup.ai/p/opening-the-gateways-to-data) |  |
| `51-let-s-bing-it.png` | [Published 2011: “Let’s Bing It” - When will that become a household phrase?](https://home.makeyourmindup.ai/p/let-s-bing-it-when-will-that-become-a-household-phrase) |  |

## The name "Krish" on the site

| Where a reader sees it | What changes it |
|---|---|
| "By Krish" on the welcome page; "makeyourmindup, Krish, Substack" in the browser tab and in search results | Only the name on the Substack profile. There is no switch for this line. If the profile's name is `makeyourmindup`, Substack drops the line, because it never prints a name that repeats the publication's. |
| "KRISH" beside a post's date | The publication's byline switch in Settings (not seen). It turns the name off beside every post. |
| "by Krish" in a post's browser tab | Only the profile name. |
| The photo beside the name on a post | The byline photo switch, next to the byline switch (not seen). |
| The "People" card and the photo in the Subscribe box on the About page | The profile's own name, photo and bio. |

Changing the profile name is not a small step: it is the name on every comment, Note and chat on Substack, everywhere,
past ones too. The choice is Krish's, so it is not in the list above.

## Words

No words on the site need to change. The short description, the About page, the three section descriptions and "No
thanks" were read on 27 December 2026 and match `COPY.md` and `SETTINGS.md`. One new line, for the welcome picture's
description if Substack asks for one (new copy):

```
The name makeyourmindup in black capitals on yellow, above three article covers.
```

## What Substack does not let us set

- No Epunda Slab, and no way to upload a font.
- The menu, dates, summaries and buttons stay in Substack's own font.
- Small rows in the archive and on a phone show the middle square of a cover, so its words are cut there. The post's
  title sits beside it.
- A play button covers the middle of every video cover, and the running time covers the bottom left. The covers keep
  both places clear of words.
- Coral (`#FF6A4D`) cannot be the accent or the header: Substack puts white words on it, at 2.8 to 1, too faint to read.

## Picture credits

Printed on the covers themselves: Josh D'Amaro, Spc. Albert Juarez, US Army (public domain); Sundar Pichai, Lukasz
Kobus, European Commission (CC BY 4.0); Dario Amodei, TechCrunch (CC BY 2.0); Mark Zuckerberg, Anthony Quintano (CC BY
2.0); Robert Kyncl, BazzaJ (CC BY-SA 4.0); Tobi Lütke, Benjamin Forrest (CC BY-SA 4.0). Screenshots carry their source
and date. Company logos are the companies' own files.
