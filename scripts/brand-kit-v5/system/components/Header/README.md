# Header

The mark, the day and two or three words to press. It is part of the first sheet and scrolls away with it.

```jsx
<Header when="Monday 28 December" links={[{ label: "All industries", href: "/all" }, { label: "Brain Food", href: "#brain-food" }]} />
```

- `colour` is the colour of the sheet it stands on. The mark takes the right colours by itself.
- It has no rule under it, no background of its own and no button.
- If the page ends on a `Footer`, which has a large mark, the header is the one other place the mark may stand.
