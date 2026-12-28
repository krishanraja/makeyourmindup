# Field

A box to type in, 60 pixels tall with a 3 pixel edge, its name above it and its button joined on. The members page uses it.

```jsx
<form onSubmit={send}>
  <Field label="Your email" type="email" name="email" placeholder="you@example.com" action="Send my link" error={problem} />
</form>
```

- The name stays above the box. Never use the example words as the name.
- `error` says what to do, under the box. It is dark red on butter, mint and cream, and ink on coral and lilac.
- On a dark page the edge is butter. In a window under 420 pixels the button goes under the box.
- To subscribe to Brain Food use `SignUp`, not a field: Substack holds the list.
