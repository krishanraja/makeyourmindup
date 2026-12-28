# Button

The one button: a square block of ink with butter words. On a dark page it is butter with ink words, by itself.

```jsx
<Button label="Subscribe" href="https://home.makeyourmindup.ai/subscribe" />
<Button label="Send my link" onClick={send} busy={sending} />
```

- One button leads on a sheet. Every other thing to press there is a `Link`.
- Say what happens in one to three words: Subscribe, Start reading, Send my link.
- It has no second style, no outline version and no icon. It never has a rounded corner or a shadow.
- Pointing at it underlines the words. The keyboard ring is 3 pixels thick and 3 pixels away.
- `busy` underlines nothing and stops nothing by itself. Ignore the press in your own code while it is on.
