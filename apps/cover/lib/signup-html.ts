import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { campaignSource, fallbackUrl } from './attribution'
import { TITLE_FACES } from './anton-caps'
import { SITE } from './content'
import { dayOf, tallySecret, tallyToken } from './tally'

// One small document for a browser handed off by another app. No Edition data,
// external CSS, storage access or JavaScript is required to display or submit it.
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

// Only the repository's own, fixed SVG is embedded. Keep the page readable
// even if a deployment omits the artwork.
const wordmark = (() => {
  // The file gives points to fourteen places. Three are a thousandth of the mark's own unit, far finer than any screen,
  // and take 5 KB off a page that must arrive whole at once.
  try {
    return readFileSync(join(process.cwd(), 'public', 'hub', 'wordmark-on-colour.svg'), 'utf8')
      .replace(/\d+\.\d{4,}/g, (n) => String(Math.round(+n * 1000) / 1000))
  }
  catch { return 'Make Your Mind Up' }
})()

// The News Bill look (Ruling, Krish, 2026-12-25: this venture takes the look he approved from pictures): butter, ink
// type, the name in the headline face and one square field and button. The two faces are the site's own files, asked
// for from this origin only, and the title's own letters come in the page (scripts/anton-caps.py), so it is right at
// the first paint; if the rest do not arrive the system faces named after them draw the page at once.
// Older Android WebViews discard whole declarations containing clamp() or min().
// Supply the simple values first so the field and page retain their margins.
const styleFor = (face: string) => `
@font-face{font-family:Bill;src:url(${face})}
*{box-sizing:border-box}
@font-face{font-family:SF;src:local('Times New Roman');ascent-override:98.01%;descent-override:31.44%;line-gap-override:0%;size-adjust:100.5%}
@font-face{font-family:Slab;src:url(/fonts/epunda-slab.woff2) format('woff2');font-weight:300 900;font-display:swap}
:root{color-scheme:light;background:#ffd84d;color:#0c1512;font:470 106.25%/1.42 Slab,SF,Rockwell,Georgia,serif}
body{margin:0;overflow-wrap:break-word;overflow-wrap:anywhere}
main{max-width:34rem;margin:auto;padding:2rem 20px;padding:clamp(1.25rem,5vh,3.5rem) clamp(20px,6vw,32px) 2rem}
a{color:inherit;font-weight:600;text-decoration-thickness:2px;text-underline-offset:.22em}
a:hover{text-decoration-thickness:3px}
:focus-visible{outline:3px solid #0c1512;outline-offset:3px}
header{border-bottom:3px solid #0c1512;padding-bottom:.6rem;margin-bottom:1.6rem;margin-bottom:clamp(1rem,4vh,3rem)}
header a{display:flex;width:15.2rem;max-width:100%;min-height:44px;align-items:center}
header svg{display:block;width:100%;height:auto}
p,h1{margin:0}
.kicker{font-weight:600;margin-bottom:1rem}
.kicker svg{vertical-align:-.12em;margin-right:.55rem}
h1{margin:0 0 .6rem -.035em;font:400 3.5rem/.95 Bill,Impact,'Arial Narrow',sans-serif;font-size:clamp(3.2rem,20.8vw,7.1rem);text-transform:uppercase}
.long h1{font-size:clamp(3rem,18vw,6.2rem)}
.dek{font-size:1.3rem;line-height:1.25;letter-spacing:-.018em;text-wrap:pretty}
form{margin-top:1.4rem}
label{display:block;font-weight:640;margin-bottom:.4rem}
input,button{display:block;width:100%;border-radius:0;min-height:3.35rem;padding:.75rem 1rem;padding:.75rem min(1rem,6vw);font:inherit;color:#0c1512}
input{color-scheme:light;background:#fff3c2;border:3px solid #0c1512;font-weight:500;font-size:1.1rem}
input::placeholder{color:#4a4326;opacity:1}
input[aria-invalid]{border-color:#8a1c12}
button{border:0;background:#0c1512;color:#ffd84d;font-weight:800;font-size:1.15rem;cursor:pointer}
button:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.22em}
button:disabled{cursor:progress}
.note{font-size:.95rem;margin-top:.8rem;text-wrap:balance}
.links{border-top:3px solid #0c1512;margin-top:1.5rem;padding-top:.4rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1.1rem}
.links a{display:inline-flex;align-items:center;min-height:44px}
[role=alert]{color:#8a1c12;font-weight:640;margin:.8rem 0}
@media(max-height:540px){main{padding-top:.45rem}header{padding-bottom:.2rem;margin-bottom:.8rem}
h1{font-size:2.5rem;margin:.2rem 0 .3rem}.dek{font-size:1.05rem}form{margin-top:.75rem}}
@media(max-height:380px) and (min-width:500px){form{display:flex;flex-wrap:wrap;gap:.45rem 0}
label,.note,[role=alert]{flex-basis:100%}label{margin:0}
input{flex:1 1 14rem;min-width:0}button{flex:1 1 auto;width:auto;margin:0}}
`

const styles = { open: styleFor(TITLE_FACES.brainFood.src), inbox: styleFor(TITLE_FACES.inbox.src) }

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
  'content-security-policy': `default-src 'none'; img-src 'self'; font-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src ${hash(styles.open)} ${hash(styles.inbox)}; script-src ${hash(enhance)}`,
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
<title>${escape(title)} | Make Your Mind Up</title><style>${inbox ? styles.inbox : styles.open}</style></head>
<body><main${inbox ? ' class="long"' : ''}>
  <header><a href="/" aria-label="Make Your Mind Up, home">${wordmark}</a></header>
  <h1>${escape(title)}</h1>
  <p class="kicker"><svg aria-hidden="true" width="31" height="16" viewBox="0 0 31 16" fill="currentColor"><path d="M8 8l6.06-3.5a7 7 0 1 0 0 7z"/><circle cx="17" cy="8" r="1.8"/><circle cx="23" cy="8" r="1.8"/><circle cx="29" cy="8" r="1.8"/></svg>Weekly digest</p>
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
