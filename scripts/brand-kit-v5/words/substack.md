# How Substack is set

This is what is live on home.makeyourmindup.ai since 28 December 2026.

## The site

| Where | Setting | Value |
|---|---|---|
| Header, Images | Logo | `site/square-logo.png` |
| Header, Images | Wordmark | `site/wordmark-wide.png` |
| Header, Images | Wordmark size | 40 |
| Header, Display | Navigation | Text |
| Header, Colors | Background | #FFD84D |
| Home, Colors | Background | #0C1512 |
| Home, Colors | Accent | #7EF0C0 |
| Home, Colors | Footer | #0C1512 |
| Home, Fonts | Post titles and section titles | Anton |
| Home, Fonts | Body | Zilla Slab |
| Home, Images | Cropping | Center |
| Home, Images | Corners | None |
| Home, Recent posts | Rows | 3 |
| Footer | Social links | YouTube @makeyourmind-up, Instagram @makeyourmind.up |
| Welcome page | Image | `site/welcome.png` |
| Welcome page | Background | #0C1512 |
| Sections, Section artwork | follow.the.money | `site/section-follow-the-money.png` |
| Sections, Section artwork | under.the.hood | `site/section-under-the-hood.png` |
| Sections, Section artwork | mind.the.gap | `site/section-mind-the-gap.png` |
| Emails, Header and footer | Banner | `site/email-banner.png` |

Substack does not offer Epunda Slab. Zilla Slab is the closest it has. Navigation has to be Text, because Substack fades the words inside buttons and they cannot be read on yellow.

## The covers

`covers/` holds {{inside}} of the {{all}} live covers, the exact files. `covers.csv` lists all {{all}}, with the post each belongs to. The other {{out}} are not here because they hold a picture that cannot be passed on.

If you save a new cover on a post, look at its social title too. Substack fills it with the post's title.

## Drawing a new cover

1. Make it 1800 by 1200 pixels, as a PNG.
2. Use seven words or fewer. Say what the piece is about, not its whole title.
3. Keep every word, logo and face inside a box that starts 72 pixels from the left and 162 from the top, and is 1656 wide and 876 tall. Substack cuts the rest in some places.
4. Use one or two sheets of colour. The platform gap may be a third colour, as rule 6 says. Never ink as a sheet, and never the same first colour as the cover before it.
5. Set the words in Anton capitals, in ink. Each line fills its space.
6. Where two sheets meet, draw the edge of the section:
   - follow.the.money: a torn receipt, a zigzag.
   - under.the.hood: a lifted lid, a slanted wedge of ink.
   - mind.the.gap: a platform gap, a thick band of ink with a thin cream line in it. When the second sheet is cream, the band is butter, or coral if the first sheet is butter, and the thin line is ink. Covers 04 and 51 show it.
   - no section: one plain rule.
7. On a video post, leave the middle and the bottom clear. The play button sits there.
8. A face is a real photograph with the person's name, the photographer and the licence written on the cover. Write "Public domain" where that is the licence. Cover 03, which is live, leaves those two words out. A picture of a page has its source and date under it.
9. Put no mark on it. Substack shows the name beside every cover.
