---
kill_list_scope: canon
---
# Substack settings checklist: what the publication must say, and the read-back

Written on 8 Dec 2026 for Build 3 of the plan Krish approved that day ("Substack and the site tell the truth"), from
the Substack audit of the same day. Nothing here changes itself: Krish makes each change, or tells a session to, and
fills in the read-back column with the date and what he saw. A row with no read-back is not done.

The words to paste live in one place each. The welcome emails and the plan benefits are in `PAID.md`; the free
welcome and the About page are in `COPY.md`. This checklist points at them and holds only the copy that has no other
home: the section descriptions, the old post buttons and the gift message.

This file names Krish, as an operator's checklist does, so it is marked canon for the kill list. Every block of copy
meant for a reader (each fenced block below, except the Ruling line) is run through the kill list, in the paid-tier
scope, by `tests/paid-promise.test.ts`.

How the site looks (colours, fonts, pictures and post covers) is a separate list: `look/LOOK.md`.

Settings live at `https://home.makeyourmindup.ai/publish/settings`. If a setting is not where a row says, find it
and write where it was in the read-back. No subscriber name or address goes in a read-back: counts only.

## The checklist

| # | Where | Change | Read-back (date, what you saw) |
|---|---|---|---|
| 1 | Settings, Sections: follow.the.money, under.the.hood, mind.the.gap | Tick "Add new subscribers by default" on all three, then save each. | |
| 2 | Settings, Sections: the description of each section | Paste the three descriptions under "2. Section descriptions" below. Two of today's start with a stray ">". | |
| 3 | Vercel, the cover project, Production settings | Before row 4: check that `MEMBERS_CODE` is set (read its value there, never copy it anywhere else) and that makeyourmindup.ai/members shows the code box, not "The members page is not open yet." | |
| 4 | Settings, Emails, welcome email for paid subscribers | Paste "Welcome email to paid subscribers" from `PAID.md`. Replace `[MEMBERS CODE]` with the code you read in row 3, typed straight into Substack's editor. Send yourself a test and check that the code opens makeyourmindup.ai/members. | |
| 5 | Settings, Emails, welcome email for founding subscribers | Paste the paid email from row 4 with the founding paragraph from `PAID.md` added straight after its first paragraph. Send yourself a test. | |
| 6 | Settings, Payments, Subscription benefits | Paste the five lines under "Subscription benefits" in `PAID.md`, one per box, in order. Then open the upgrade page and read each card: every line must be true for that card's plan as it is labelled. | |
| 7 | The posts of 5, 6 and 14 Oct 2026 | Delete every "Get 25% off for 3 months" button. The offer is off and expired on 30 Oct, and the 5 and 6 Oct buttons point at the old subdomain. In the 14 Oct post, replace the paragraph that asks readers to click that button with the copy under "7. The 14 Oct post" below. Press Update; do not send the post again by email. | |
| 8 | The posts published from 19 Oct to 13 Nov 2026 | At the end of each, add Substack's subscribe button, with the line under "8. Subscribe line" below just above it. Press Update; do not send it again by email. | |
| 9 | Settings, Payments, the gift programme message | Replace the old message, which still names the publication's retired name, with the copy under "9. Gift message" below. | |
| 10 | One cadence: every Substack surface that promises email | Read the welcome page, the free welcome email, the free benefit box, the About page and the three section descriptions. Each one that mentions email promises one email every Saturday, Brain Food, and nothing else. A Monday, Wednesday or Friday piece is published with "Send via email and the Substack app" unticked (Growth's publish step, rule R133), so turning on row 1 adds no extra emails. | |
| 11 | Pending: Krish's ruling on the perks not yet delivered | Do nothing until Krish records the ruling under "11. Pending" below. Then paste that section's copy in the places it names. | |

## 2. Section descriptions

follow.the.money:

```
Who actually pays, and who actually gets paid, when AI makes money. No email of its own: the week's pieces reach you in Brain Food, every Saturday.
```

under.the.hood:

```
How AI businesses get built: what works and what does not. No email of its own: the week's pieces reach you in Brain Food, every Saturday.
```

mind.the.gap:

```
What's coming in AI, before it's obvious. No email of its own: the week's pieces reach you in Brain Food, every Saturday.
```

## 7. The 14 Oct post

Replace the paragraph that starts "AD BREAK" with:

```
makeyourmindup sends one email a week, Brain Food, every Saturday: the week's best, free. Subscribe below.
```

Leave the Subscribe button under it.

## 8. Subscribe line

```
Brain Food: the week's best, in one email every Saturday. Free.
```

## 9. Gift message

```
A gift of makeyourmindup: the AI stories that change how work is made, sold and paid for, each taken apart why by why. Every written piece is free; a paid plan adds the working files behind our pieces.
```

## 11. Pending: the perks that are not delivered yet

**Status: both stay, and both get made.** The audio editions and the monthly live session are promised on every paid
plan (Ruling, Krish, 2026-11-19) and neither exists yet: no audio pipeline, no calendar slot. Ruling (Krish,
2026-12-30): "Keep both and make them", answering whether to take the two promises off. So every surface keeps them,
and the media kit ("Free and paid") and `PAID.md` keep agreeing (`tests/paid-promise.test.ts` checks it).

What makes each one real:

- **The monthly live session.** Krish picks a day and an hour each month. Done when the first one has a date that
  annual and founding members can see.
- **The audio editions.** content-engine makes them. The first step is his ear on the draft recording of the Meta staff
  article, already on his list in Control Center. Done when the first one is on a paid post.

**If he changes his mind**, everything below is ready. He records this line in the commit that acts on it, in his own
words and with the date:

```
Ruling (Krish, 2026-12-DD): the audio editions and the monthly live session come off every paid plan until each exists.
```

The media kit's perks paragraph (`project-documentation/01_MEDIA_KIT.md`, "Free and paid") changes in a pull request
labelled `keep`, carrying that line. In the same change, the copy below replaces what is in `PAID.md` and
`content/members.json`, and then rows 4 to 6 are pasted again.

Subscription benefits, paid (3 boxes), then founding (1 box):

```
Every paid plan: diagrams and artifacts as files you can reuse
Every paid plan: one brain module of your choice (monthly: from your second payment)
Annual and founding: one AI claim a month, returned as a written teardown
Founding: every brain module free, and a monthly check-in on your biggest AI bottleneck
```

Welcome email to paid subscribers:

```
Subject: Thank you for subscribing

Every written piece on makeyourmindup is free, and it stays free, so thank you for paying for it anyway.

Every paid plan gets:

- The diagrams and artifacts from our pieces, as files you can take and reuse, at makeyourmindup.ai/members. Your members code is [MEMBERS CODE].
- One brain module of your choice: a small piece of working software that checks a number, a board update or an email against your own files before you rely on it. On the monthly plan it arrives with your second payment.

The annual plan also gets the Real-or-Theatre Desk: once a month, send us one AI claim you are being asked to believe, such as a vendor pitch, a board slide or a press release, and it comes back to you as a written teardown, every part marked real or theatre.

To claim the rest, reply to this email. Ask for the list of brain modules and we will send you a code for yours, or paste in the claim for the Desk. We read every reply.

makeyourmindup
```

The founding paragraph stays as it is in `PAID.md`.

Settings, Emails, the footer for free subscribers:

```
Paid members get the working files behind our pieces. Upgrade any time.
```

`content/members.json`, the second line under "Also included":

```
On the annual plan: the Real-or-Theatre Desk. Reply with one AI claim a month and it comes back as a written teardown.
```

`PAID.md`, the plans table:

```
| Monthly | The working files, and one brain module of their choice, from the second monthly payment. |
| Annual | Everything monthly gets, plus the Real-or-Theatre Desk: one AI claim a month, sent in by reply, returned as a private written teardown. |
```

The release email to existing paid subscribers (`PAID.md`) loses its "The audio editions." line and its live session
clause in the same change. Whether that email goes out at all is Krish's call, separately.

**The seven-day test after the change.** Pass: paid stays at 6 or more, with no refund that cites a removed perk and
no reader asking for the members code. Kill: paid falls, or a refund cites a removed perk. Then put that change back
and take it to Krish.
