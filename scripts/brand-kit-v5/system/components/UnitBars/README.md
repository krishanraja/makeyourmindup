# UnitBars

Counted things. One block is one real thing, so a reader can check the bar by counting.

```jsx
<UnitBars unit="one AI headline that named the company" source="Counted by makeyourmindup.ai, 4 to 28 December 2026."
  rows={[{ label: "Netflix", count: 23 }, { label: "Adobe", count: 18 }]} />
```

- Whole numbers only, up to about 300. Every row is drawn to the same scale.
- Sixty blocks at most stand in a row. More go on to the next row.
- For percentages or money, write the figure in Anton instead (`figure-large`).
- Always give `unit` and `source`. This way of drawing comes from the rules for carousels; the website draws the same count as plain bars.
