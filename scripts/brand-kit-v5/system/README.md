**AI news for the creative industries, every morning.** Make Your Mind Up is a free daily publication: three AI stories a day, each with a question to think about, and one email a week called Brain Food. Its motto is: Creativity, AI and money, simplified.

This is the News Bill look. It is live on makeyourmindup.ai, on the Substack at home.makeyourmindup.ai, on all 51 post covers and on the banner of its emails. The look before it, v5 of November 2026, is kept under `archived/v5/`, marked “Old. Do not use.”

## The look in six rules

1. **A page is a run of flat sheets** from one edge of the window to the other: `butter`, `coral`, `lilac`, `mint` and `cream`. They take turns. Butter opens and closes. No colour belongs to a section, a subject or a mood.
2. **Everything on a sheet is ink.** Words, rules, buttons and the mark. Never a coloured word on a colour.
3. **Every headline is a `Bill`:** Anton capitals, broken into a few lines, each line exactly as wide as the space, unless it reaches the greatest height. Never set its size by hand.
4. **Everything else is Epunda Slab.** Reading is weight 470, bold is 640, a question is 620, a button is 800. There is no third typeface and nothing is slanted.
5. **Rules are 3 pixels thick and corners are square.** Lists stand between rules. There are no cards.
6. **One headline leads, one button leads.** Every other thing to press is underlined words.

Never use a gradient, a shadow, grain, glass, a rounded corner, small spaced-out capitals, a tilted sticker, a coloured strip or a glow. If a page looks like a dashboard or a magazine template, it is wrong.

## Dark and light

The colour sheets are the same for every reader. Only `Sheet colour="page"` changes: ink with cream words and butter buttons (`data-theme="dark"`), or cream with ink words and ink buttons (`data-theme="light"`). Use the `th-` colours there and nowhere else.

## A page, from top to bottom

`Header` and `Bill place="opening"` on butter, with a `nb-lead` sentence, `SignUp` and a `RuledRow` of what is on the page. Then one sheet for each story or part, the colours taking turns. Then `Footer`, on butter.

```jsx
const { Header, Sheet, Bill, SignUp, RuledRow, Footer } = window.MakeyourmindupDesignSystem_c95a6b;
<>
  <Header when="Monday 28 December" links={[{ label: "Brain Food", href: "#brain-food" }]} />
  <Sheet colour="butter">
    <Bill as="h1" place="opening" text="Who gets paid when AI makes the work?" />
    <p className="nb-lead" style={{ marginTop: 44 }}>AI news for the creative industries, every morning.</p>
    <SignUp href="https://home.makeyourmindup.ai/subscribe" />
  </Sheet>
  <Sheet colour="coral"><Bill place="story-wide" text="Publishers disagree on when AI use in books needs declaring" /></Sheet>
  <Footer line="Corrections are welcome in the Substack comments." action="Subscribe free" actionHref="https://home.makeyourmindup.ai/subscribe" />
</>
```

On a phone the same page has 18 pixels at each side and shorter headline lines. Every button, and every link that stands by itself, has a press area at least 44 pixels tall. A link inside a sentence is as tall as its line. The live website does not do this everywhere yet: on 28 December 2026 its Privacy link and the links to its sources were 20 to 28 pixels tall.

## Pictures

A story has one large photograph beside its headline, uncovered, to the edge of the window. A person is shown by a real photograph with their name, the photographer and the licence. A company is shown by its own logo, unchanged. Leave a picture out before you use one that is only decoration. There are no illustrations, icons or drawn characters.

## Proof

Every number names who counted it and when. Show the real thing: `Evidence` for a page or exact words, `UnitBars` for things that can be counted. Never invent a figure, a quote or a page.

## Words

- Plain British English that a tired reader understands the first time. Whole sentences.
- Say what happened, why it matters to somebody who makes things for a living, and leave them with a question. Do not answer it for them.
- No em dashes, no hype, no hashtags, no emoji.
- In a sentence the name is Make Your Mind Up. The slash belongs only to the mark.
- The email is Brain Food. The three sections of the Substack are follow.the.money, under.the.hood and mind.the.gap, always in lower case with dots.

## The mark

Use one on each page or picture, from the Logos group: `-on-colour` on a colour, the plain name on ink, `-on-light` on cream. A page may have one in its header and one across its footer. The Marks page shows them all.

## Substack

The page SubstackCovers shows the live covers and the rules for the next one. The Substack group holds the seven pictures of the site as they are live. Its settings: header #FFD84D, page #0C1512, accent #7EF0C0, titles in Anton, reading in Zilla Slab (Substack does not offer Epunda Slab), square corners, pictures cropped from the centre.

40 of the 51 covers are in the brand kit. The other 11 hold pictures of web pages, or photographs made for one post, that cannot be passed on.

## What still has the older look

Use these as they are, and make nothing new like them: the profile pictures and banners on YouTube, Instagram, Facebook and X (the Channel art group), the strip at the foot of a signed email, covers with a video face, single cards, and the quiz, meme, simple advice and explainer carousels.

There is no carousel, slide deck or document template in this look yet. If somebody asks for one, build it from these pieces and say it is new.
