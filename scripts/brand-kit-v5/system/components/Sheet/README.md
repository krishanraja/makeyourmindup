# Sheet

A run of flat colour from one edge of the window to the other. A page is nothing but sheets, one after another, with no gap.

```jsx
<Sheet colour="butter"><Bill as="h1" place="opening" text="Who gets paid when AI makes the work?" /></Sheet>
<Sheet colour="page"><p className="nb-lead">AI news for the creative industries, every morning.</p></Sheet>
```

- `colour`: `butter`, `coral`, `lilac`, `mint`, `cream` or `page`. Butter opens and closes a page. The others take turns, and two sheets of one colour never touch.
- No colour belongs to a section or a subject.
- `page` follows `data-theme` on the page: `dark` or `light`. The other sheets never change.
- The words keep to a measure of 1600 pixels at most, and stand 40 pixels from the edge, 18 on a phone.
- Never put a sheet inside a card, round its corners or lay one over another.
- Classes for the words on it: `nb-lead`, `nb-q` for a question, `nb-h` for a heading, `nb-small`.
