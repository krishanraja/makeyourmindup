# Evidence

Proof: a real picture of a page in a frame of ink, or somebody’s exact words with the part that matters on a solid block.

```jsx
<Evidence src={shot} alt="What the picture says, in words" source="The Official Charts, 11 November 2026" />
<Evidence quote="Their exact words." mark="exact words" source="Name, title, 4 December 2026" href="https://example.com" />
```

- `source` always names who and when. Without one, leave the evidence out.
- `mark` must be part of `quote`, letter for letter.
- Never draw a page that does not exist, and never tidy up a quote.
- On the Substack covers a picture of a page has the same frame and the same line under it. The block behind words comes from the rules for carousels; the website does not use it yet.
