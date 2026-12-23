import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { campaignSource, fallbackUrl } from './attribution'
import { SITE } from './content'
import { dayOf, tallySecret, tallyToken } from './tally'

// One small document for a browser handed off by another app. No Edition data,
// external CSS, storage access or JavaScript is required to display or submit it.
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

// Only the repository's own, fixed SVG is embedded. Keep the page readable
// even if a deployment omits the artwork.
const wordmark = (() => {
  try { return readFileSync(join(process.cwd(), 'public', 'hub', 'wordmark.svg'), 'utf8') }
  catch { return 'Make Your Mind Up' }
})()

// Older Android WebViews discard whole declarations containing clamp() or min().
// Supply the simple values first so the field and page retain their margins.
const style = `
*{box-sizing:border-box}
:root{color-scheme:dark;background:#0c1512;color:#f4efe4;font:100%/1.45 system-ui,sans-serif}
body{margin:0;overflow-wrap:break-word;overflow-wrap:anywhere}
main{max-width:32rem;margin:auto;padding:2rem 20px;padding:clamp(1.25rem,5vh,3.5rem) clamp(20px,6vw,32px) 2rem}
a{color:inherit;text-underline-offset:.19em}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid #7ef0c0;outline-offset:4px}
header{border-bottom:1px solid #42534d;padding-bottom:1.15rem;margin-bottom:2.25rem;margin-bottom:clamp(1.6rem,6vh,4.5rem)}
header a{display:flex;width:13rem;max-width:100%;min-height:44px;align-items:center}
header svg{display:block;width:100%;height:auto}
p,h1{margin:0}
.kicker{color:#7ef0c0;font:600 .78rem/1.4 ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase}
.kicker svg{vertical-align:-.18em;margin-right:.55rem}
h1{margin:.6rem 0 .8rem;font:500 3rem/1.06 Georgia,serif;font-size:clamp(2.625rem,13.5vw,4rem);letter-spacing:-.045em}
.dek{font-size:1.125rem;color:#d5d9d3;text-wrap:pretty}
form{margin-top:1.6rem}
label{display:block;font-weight:550;margin-bottom:.45rem}
input,button{width:100%;border-radius:2rem;min-height:3.35rem;padding:.75rem 1.15rem;padding:.75rem min(1.2rem,6vw);border:0;font:inherit;color:#0c1512}
input{color-scheme:light;background:#f4efe4;font-size:1.1rem}
input::placeholder{color:#586359;opacity:1}
button{margin-top:.75rem;background:#7ef0c0;font-weight:700;cursor:pointer}
button:hover{background:#a2f6d4}
button:disabled{cursor:progress}
.note{color:#bdc8c3;font-size:.9rem;margin-top:1rem}
.links{border-top:1px solid #42534d;margin-top:1.65rem;padding-top:.65rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1.1rem}
.links a{display:inline-flex;align-items:center;min-height:44px;font-size:.95rem}
.links a:first-child{color:#7ef0c0}
[role=alert]{color:#ffccac;font-weight:550;margin:.8rem 0}
@media(max-height:540px){main{padding-top:.45rem}header{padding-bottom:.35rem;margin-bottom:.9rem}
h1{font-size:2.25rem;margin:.3rem 0}.dek{font-size:1rem}form{margin-top:.85rem}}
@media(max-height:380px) and (min-width:500px){form{display:flex;flex-wrap:wrap;gap:.45rem .8rem}
label,.note,[role=alert]{flex-basis:100%}label{margin:0}
input{flex:1 1 14rem;min-width:0}button{flex:1 1 auto;width:auto;margin:0}}
`

// Leave the browser in charge of the POST. Guard a second tap in the same
// document, then reset on Back, including a restore from the back-forward cache.
// The counter reads text. Let fetch use its default text type so old WebViews
// can send the anonymous visit without a keepalive preflight.
const enhance = `(function(){
  var f=document.querySelector('form'),b=f.querySelector('button'),s=f.querySelector('[data-offline]');
  var label=b.textContent;
  f.addEventListener('submit',function(e){
    if(b.disabled){e.preventDefault();return}
    if(navigator.onLine===false&&s.hidden){
      e.preventDefault();s.hidden=false;b.textContent='Try anyway';return
    }
    s.hidden=true;b.disabled=true;b.textContent='Subscribing…';f.setAttribute('aria-busy','true')
  });
  window.addEventListener('pageshow',function(){s.hidden=true;b.disabled=false;b.textContent=label;f.removeAttribute('aria-busy')});
  window.addEventListener('online',function(){if(!b.disabled){s.hidden=true;b.textContent=label}});
  var visit=f.getAttribute('data-visit');
  if(visit&&!navigator.webdriver&&window.fetch){
    fetch('/api/tally',{method:'POST',mode:'same-origin',body:visit,
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}).catch(function(){})
  }
})();`
const hash = (value: string) => "'sha256-" + createHash('sha256').update(value).digest('base64') + "'"

export const signupHeaders = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'private, no-store',
  'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin',
  'content-security-policy': `default-src 'none'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src ${hash(style)}; script-src ${hash(enhance)}`,
}

type Stage = 'open' | 'email' | 'uncertain' | 'restart' | 'inbox'

export function signupPage(page: URL, stage: Stage = 'open', draft = '') {
  const inbox = stage === 'inbox'
  const problem = stage === 'email' ? 'Check your email address and try again.'
    : stage === 'uncertain' ? 'We couldn’t confirm your request. Check your inbox before trying again.'
    : stage === 'restart' ? 'Your request wasn’t sent. Open the subscription page and try again.' : ''
  const title = inbox ? 'Check your inbox' : SITE.brainFood.short
  // The page this replaces sent one anonymous visit from the browser. Do not
  // turn a link fetch, an error or an inbox refresh into another visit.
  const secret = stage === 'open' ? tallySecret() : null
  const visit = secret && JSON.stringify({
    event: 'visit', ...campaignSource(page.searchParams), token: tallyToken(secret, dayOf(new Date())),
  })
  const form = `<form method="post" action="/subscribe"${visit ? ` data-visit="${escape(visit)}"` : ''}>
    <input type="hidden" name="url" value="${escape(page.href)}">
    <label for="email">Your email</label>
    <input id="email" type="email" name="email" autocomplete="email" inputmode="email" required maxlength="254"
      placeholder="you@work.com" value="${escape(draft)}" aria-describedby="note${problem ? ' problem' : ''}"${stage === 'email' ? ' aria-invalid="true"' : ''}>
    ${problem ? `<p id="problem" role="alert">${problem}</p>` : ''}
    <p role="alert" data-offline hidden>You may be offline. Check your connection.</p>
    <button type="submit">${escape(SITE.footer.subscribe)}</button>
    <p class="note" id="note">${escape(SITE.brainFood.note)} <a href="/privacy">Privacy</a></p>
  </form>`
  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | Make Your Mind Up</title><style>${style}</style></head>
<body><main>
  <header><a href="/" aria-label="Make Your Mind Up, home">${wordmark}</a></header>
  <p class="kicker"><svg aria-hidden="true" width="31" height="16" viewBox="0 0 31 16" fill="currentColor"><path d="M8 8l6.06-3.5a7 7 0 1 0 0 7z"/><circle cx="17" cy="8" r="1.8"/><circle cx="23" cy="8" r="1.8"/><circle cx="29" cy="8" r="1.8"/></svg>Weekly digest</p>
  <h1>${escape(title)}</h1>
  <p class="dek">${inbox ? 'If Substack asks you to confirm your email address, follow the link in its message.'
    : 'Get the week’s best AI stories for the creative industries in one free email.'}</p>
  ${inbox ? '' : stage === 'restart' ? `<p role="alert">${problem}</p><a href="/subscribe">Open the subscription page</a>` : form}
  <nav class="links" aria-label="More options">
    <a href="/">Read the latest Edition</a>
    ${inbox ? '<a href="/privacy">Privacy</a>' : `<a href="${escape(fallbackUrl(page))}" rel="noreferrer">Open Substack</a>`}
  </nav>
</main>${inbox || stage === 'restart' ? '' : `<script>${enhance}</script>`}</body></html>`
  return new Response(html, { headers: signupHeaders, status: stage === 'restart' ? 400 : 200 })
}
