# Give makeyourmindup's Substack its new look

You are working for Krish, the owner of the Substack publication makeyourmindup (home.makeyourmindup.ai). You are in his
browser, already signed in to Substack. Everything you need is in this folder. By pasting this job Krish has said yes to
exactly the changes listed here, and to nothing else.

The job changes how the publication looks: 51 post covers, the header, the headline font, the welcome page, three
section pictures and the picture at the top of its emails. No words on the site change.

| In this folder | What it is |
|---|---|
| `covers.csv` | The 51 posts in the order to do them: the new cover's file name, the post's edit page and its live page. You write the result of each one here as you go |
| `covers/` | The 51 new covers, each 1800 x 1200 |
| `site/` | The logo, the name, the welcome picture, the email picture and three section pictures |
| `how-it-should-look/` | Mock-ups of the finished pages, to compare with |

## Rules

1. **Never send an email.** Saving a change to a published post must not email anyone. Leave every "send", "email" or
   "notify" choice off and use the plain Update or Save. If the only button left would send something, stop and tell Krish.
2. Change only the picture or the setting named here. Never change a title, a subtitle, the text of a post, a date, a
   section, who can read it, a price or a web address. Never delete, unpublish or copy a post.
3. Never accept a paid feature, a trial or a new offer.
4. Use only the files in this folder. Never crop or edit them.
5. If a screen does not match these steps, look for the setting under a nearby name. If it is not there, write "not
   found" with what you saw, leave it, and go on to the next one.
6. If the same thing fails twice, stop trying it. Write down what happened and go on. If three posts in a row fail, stop
   and tell Krish.
7. If you are cut off, start again from `covers.csv`: skip every post whose result says "done".

**Putting a picture in.** Do not click the upload button first: it opens a window of the computer that you cannot see.
Find the page's own file box (an `input` of type `file`) and give it the file from this folder. If the browser will not
take a file from you, tell Krish which file to drop where, wait for him, then carry on.

## Step 1. One post, to prove the route

Do the first row of `covers.csv`. It is a 2011 article that has no cover, so very few people see it if something goes wrong.

For this post and every later one:

1. Open its edit page from the `edit page` column. If Substack shows the post instead, press Edit.
2. Open the post's Settings, find Social preview, and upload the file named in that row.
3. Save with Update, sending nothing (rule 1).
4. Open its live page and check that nothing else has changed.
5. If the row says `yes` under `video post` and the old picture still shows on the live page or the home page, change the
   video's own thumbnail to the same file too.
6. Write `done`, `not found` or `failed` under `result`, and one line under `what you saw`.

## Step 2. The five posts at the top of the home page

Do rows 2 to 6 of `covers.csv` the same way.

## Step 3. The site's look

Open `https://home.makeyourmindup.ai/publish/website-editor/home`. Take one screenshot of each panel before you change
it. Save after each group.

| Where | Setting | Change it to | It is now |
|---|---|---|---|
| Header, Images | Logo | `site/square-logo.png` | a cream and mint circle on dark green |
| Header, Images | Wordmark | `site/wordmark-wide.png` | the name in cream and mint |
| Header, Images | Size | 40 | 29 |
| Header, Display | Navigation | Text | Button |
| Header, Colors | Background | `#FFD84D` | dark green |
| Home page, Typography | Post titles | Anton | Playfair Display |
| Home page, Typography | Section titles | Anton | Playfair Display |
| Home page, Images | Rounding | None | Large |
| Home page, the "Recent posts" block | Rows | 3 | 1 |
| Post page, Typography | Body | Zilla Slab | Spectral |
| Footer, Social links | YouTube | `@makeyourmind-up` | empty |
| Footer, Social links | Instagram | `@makeyourmind.up` | empty |
| Footer, Social links | LinkedIn | clear it | a personal profile |
| Welcome page | Image | `site/welcome.png` | a square dark green picture |

Change the header's Wordmark, Navigation and Background in the same save: the old cream name cannot be read on yellow,
and the menu cannot be read on yellow while it is made of buttons.

Leave these alone: the header's layout, the page colours (`#0C1512` behind, `#7EF0C0` for buttons), the picture cropping
(Center), the large post and four small ones at the top of the home page, and the hidden banner in the footer.

If Substack asks for a description of the welcome picture, use: `The name makeyourmindup in black capitals on yellow,
above three article covers.`

## Stop here and show Krish

Open the live home page on a computer width and a phone width. Show Krish both beside `home-computer.png` and
`home-phone.png` from `how-it-should-look/`, and list anything marked `not found` or `failed`. Ask: "Shall I carry on with the
other 45 covers?" Go on when he says yes.

## Step 4. The other 45 covers

Do rows 7 to 51 of `covers.csv`, in order.

## Step 5. The three sections and the email

1. Settings, Sections: open each section and change its logo. follow.the.money takes `site/section-follow-the-money.png`,
   under.the.hood takes `site/section-under-the-hood.png`, mind.the.gap takes `site/section-mind-the-gap.png`. Change
   nothing else there.
2. Settings, Emails, Email header and footer: change the banner to `site/email-banner.png`. Do not send a test
   email.

## When you finish

Look at the live home page, the archive, one post, one section page and the welcome page. Then tell Krish, in a few plain
lines:

- how many covers are done, not found and failed, with the names of any that are not done;
- which settings are done and which were not found, with the name Substack uses for each;
- whether anything was sent, or changed beyond this list ("nothing" if nothing was).

Keep `covers.csv` with your results in this folder. The old picture's address is in it for every post, so any cover can
be put back.
