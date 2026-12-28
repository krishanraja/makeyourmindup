# Make Your Mind Up brand kit

**Download:** `makeyourmindup-brand-kit.zip` in this folder holds all of it. Open `00 START HERE.md` inside it first:
it says what the look is, what is live, and which file does which job. `preview.png` is the first page of its brand book.

The kit carries the News Bill, the look that is live on the website and, since 28 December 2026, on the Substack, its
covers and its emails. The older v5 look stays in it, labelled, only where it is still live
(the profile pictures, Channel art and the email signature strip) or where a program still reads it (four typefaces).

## How it reaches Drive

The home computer unpacks the zip into Drive, `makeyourmindup > 1 Brand kit (permanent)`, within the hour of a change
reaching main (content-engine `scripts/library-sync.ps1`). It writes over changed files and never deletes. So:

- the zip's name, its address here and the one folder inside it keep their names;
- `fonts` and `Channel art` keep their names, because programs read them by path;
- never put a file into that Drive folder by hand;
- a file dropped from the kit stays in Drive until its owner removes it.

This repository can be read by anyone. Nothing private goes in, and nothing whose licence is not known: 11 of the 51
live Substack covers are left out for that reason, and `Substack/covers.csv` in the kit names them.

## How to build it

```
npm ci --prefix apps/cover                      the tools for the next line
sh scripts/brand-kit-v5/src/bundle.sh           only after a change to src/ or to apps/cover/lib/bill.ts
python scripts/brand-kit-v5/build.py --content-engine <checkout>
```

The build stops if a carried file is not the exact file named in `carried.json`, if words run off a page of the brand
book, if a pair of colours cannot be read, or if an em dash, a private name or a hidden note gets in. Two builds of the
same files give the same zip.

| Place | What it holds |
|---|---|
| `scripts/brand-kit-v5/build.py` | The builder, and the one list of colours, sizes and marks |
| `scripts/brand-kit-v5/words/` | The words of the kit, the brand book and the palette |
| `scripts/brand-kit-v5/web/` | The web page to start from, its styles, and the script that sets a headline |
| `scripts/brand-kit-v5/src/` | The pieces of the Claude design system. The headline uses the website's own setter |
| `scripts/brand-kit-v5/system/` | The pages of the Claude design system |
| `scripts/brand-kit-v5/carried.json` | The sha256 of every live Substack picture and Channel art file |
| `scripts/brand-kit-v5/blobs.json` | The pictures the Claude design system holds, by group and stored id |

To carry a new cover: add its row to `apps/cover/substack-kit/look/covers.json`, add its sha256 to `carried.json`, and
build once with `--from <folder laid out like the kit>`.

`substack-wordmark-wide-1280x256-transparent.png` beside this file is the older header picture of the Substack. It was
replaced on 28 December 2026 and is kept as a record.

## The Claude design system

https://claude.ai/artifact/BHa7Mh4htPNgGAieCLhDDP is refreshed from `.cache/brand-kit-v5/system/project`, which the same
build writes. Its colours, class names and headline script are the kit's own. Its older pages are under `archived/`.
