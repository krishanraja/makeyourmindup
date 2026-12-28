---
kill_list_scope: canon
---
# Substack refresh kit

The Substack kit, on the v5 brand (locked 2026-11-25). Nothing here posts itself:
Krish pastes it in. The copy lives in `COPY.md`, and the paid-tier copy in
`PAID.md`, both scanned by the kill list (`npm run kill-list`). `SETTINGS.md` is
the numbered checklist of every Substack setting the publication's promises rest
on (sections, welcome emails, plan benefits, old post buttons, the gift message),
each with a read-back column, plus the copy that waits on Krish's perks ruling. This README is
marked canon because it quotes the old tagline in order to remove it.

**The look was redrawn on 27 December 2026** to match makeyourmindup.ai. `look/LOOK.md` lists every setting, picture and
post cover to press, in order. It has been live since 28 December 2026 and replaces "The images" and "Colours" below: do
not upload those pictures or set those colours again.

## Why it exists

Read live on 2026-12-21: the short description and the About page carry the v5 words, so steps 2 and 4 below are done.
The image, colour, email and benefit steps have no dated read-back; `SETTINGS.md` holds the ones that matter to a
reader. What follows is why the kit was made.

As of 2026-09-25 the Substack is titled makeyourmindup, but its short
description reads "Build your edge in the AI era.", which fails the repo kill
list (`in the AI era` is a preach pattern). The About page still opens with the
old introduction. The "30 Under 30" and themindmaker.ai lines are not on the
About page at all: they sit in Krish's personal Substack profile bio, which
shows beside every post and on the About page. The cover sends every reader
there, so the hub has to match the front door.

## The images

The images are the v5 Channel art, not files in this folder. The retired
images that used to sit in `images/` (the block mark logo, the old wordmarks,
the 1100 x 220 email banner, the welcome image, the theatre social preview and
the editor photo) are removed and must not be uploaded. Take every image from
Google Drive, `makeyourmindup > 1 Brand kit (permanent) > Channel art` (folder
id `1FVfcoSMT3DCzvyvsq0KHdSgr8JTzRBIe`), which is
the `Channel art/` folder of `brand-kit/makeyourmindup-brand-kit.zip` in this
repository (built by `scripts/brand-kit-v5/build.py`).

| File in Channel art | Where it goes in Substack | Size |
|---|---|---|
| `substack-logo-1024.png` | Website editor, Header, Logos: logo | 1024 square, the icon on ink |
| `substack-wordmark-wide-1280x256.png` | Website editor, Header, Logos: wordmark (wide logo), but upload the transparent version below | 1280 x 256, the one-line mark (the icon as the O) on ink, at 5:1 |
| `substack-cover-1080.png` | Website editor, Welcome page, Image (cover photo) | 1080 square, S3h, the same image as the profile picture |
| `substack-email-banner-2200x440.png` | Settings, Emails, Email header & footer: banner, the one masthead on every email | 2200 x 440, so 1100 x 220 at 2x |
| `social-card-1200x630.png` | Per post, not a setting: post Settings, Social preview, Upload New, for a post with no image of its own | 1200 x 630 |

The short description in `COPY.md` must match `bios-and-descriptions.txt` in the
same Drive folder word for word; if they differ, the Drive file wins. `how-they-crop.jpg` shows what each platform
crops.

The header's wordmark is `substack-wordmark-wide-1280x256-transparent.png`, the same file with its ground
keyed out (3 Dec 2026, "yes to all, go"). Both carry the one-line mark since 3 Dec 2026 (Krish: "yes, add it
everywhere and swap the Substack header"); the email banner does too. The Channel art file sits on grained ink, which reads as `#141D1A` on
average, so on the flat `#0C1512` header it showed as a faint box. The transparent version keeps the mark's
exact position, size and colours (cream `#F4EFE4`, mint `#7EF0C0`) and lets the header's own ink show through.
It is `brand-kit/substack-wordmark-wide-1280x256-transparent.png` in this repository, sha256
`7dc2019fc03e81bd2d4f4f93b84bc5386bcade80050495a2872992a00b5ae21c`. It is not in Drive's Channel art or the kit's zip.

Substack builds the publication's own share card from the logo, name and short
description, so there is no publication-level social image to upload. The
Edition's current site share card is generated at `/opengraph-image`.

Sizes follow Substack's own guidance (help centre, checked 2026-09-25): logo
at least 256 square, wordmark 1344 x 256, cover at least 600 square, email
banner 1100 x 220, social preview at least 1200 x 630.

## Colours, if Substack's theme settings allow them

Website editor, Home page, Colors. On 2026-09-25 the live values were a dark
teal background `#042f2e` and a green accent `#059669`.

- Accent: mint `#7EF0C0`
- Background: ink `#0C1512`. The v5 wide logo is the one-line mark on its own ink
  ground, so the page stays ink; never set it on cream.

## Steps

Settings live at `https://home.makeyourmindup.ai/publish/settings`; the
website editor at `https://home.makeyourmindup.ai/publish/website-editor/home`.

1. Publication name: already `makeyourmindup`. Leave it.
2. Settings, Basics, Short description: the line under "Short description" in
   `COPY.md`.
3. Open Drive, `makeyourmindup > 1 Brand kit (permanent) > Channel art`, and
   download the files named in the table above. Website editor: upload
   `substack-logo-1024.png` as the logo and `substack-cover-1080.png` as the
   welcome page image, and as the wordmark the transparent version
   (`brand-kit/substack-wordmark-wide-1280x256-transparent.png`, above), then
   set the colours above.
4. Settings, Website, Edit next to About page: delete everything and paste the
   About section of `COPY.md`.
5. Settings, Emails, Edit next to Email header & footer: upload
   `substack-email-banner-2200x440.png` from the same Drive folder, then send a
   test email.
6. Settings, Emails, Edit next to each welcome email: free from `COPY.md`,
   paid from `PAID.md`, and founding as paid plus its extra line (Substack
   sends founding members the paid email by default). Leave the imported one.
7. Settings, Payments, Subscription benefits: the lists in `PAID.md`. On
   2026-09-25 Substack's defaults were live, promising free readers only
   "Occasional public posts", which contradicts the cover.
8. No person is the byline. Every piece is the publication's, never authored
   by a person, and no face sits beside the byline (Ruling, Krish, 2026-10-28:
   "Remember, no content refers to Krish, ever. I still see that popping up
   from time to time. Even articles written are not authored by Krish. My face
   only, for assets and the video format."; Krish picked D3: "Drop it"). So
   this kit writes no profile photo, and his own profile at
   `https://substack.com/profile/edit` stays his own (Krish picked D2: "No,
   personal stays personal"), with one exception he approved on 3 Dec 2026
   ("yes to all, go"): the bio is replaced with the line under "Profile bio"
   in `COPY.md`, and nothing else on the profile changes. What makes a post show a person, a name or a
   face (bylines, the author shown on each post, the copyright line, the email
   sender name) is in Substack's settings, which only Krish changes.
9. Leave the old posts where they are. The cover only lists posts published on
   or after the relaunch date in `content/config.json`.

## Custom domain

Not part of this kit. Substack is on `home.makeyourmindup.ai` since 2026-09-25. The cover reads that address from
`content/config.json`, so another move starts with the three Substack addresses there.
