# Bill

The headline. It breaks the words into a few lines and makes each line exactly as wide as the space, the way a poster at a news stand is set. A line stops growing when it reaches the greatest height. Every headline is a `Bill`.

```jsx
<Bill as="h1" place="opening" text="Who gets paid when AI makes the work?" />
<Bill place="story" text="Publishers disagree on when AI use in books needs declaring" />
```

`place` says how much room the headline should take:

- `opening`: the one question at the top of a page.
- `story`: beside a photograph. Give it a column about 760 pixels wide.
- `story-wide`: across the whole sheet.
- `section`: the name of a part of a page. One or two lines.
- `question`: a reader’s question as the name of a page.
- `closing`: one or two words on the last sheet.

Rules:

- Write the words in ordinary letters. The piece turns them into capitals, and copying or reading aloud gives your own words.
- Never set a font size, a line break or a letter spacing on it, and never colour one word.
- In a place under 520 pixels wide it uses more, shorter lines.
- It works for one word and for seventeen. Past about eleven words it is hard to read, so cut the headline first.
- A name of one or two short words does not reach the edge in `section`. That is right: the letters have a greatest height.
- Leave at least 28 pixels between it and the words under it.
- For a picture drawn by hand, `linesOf(text, place)` gives the lines.
