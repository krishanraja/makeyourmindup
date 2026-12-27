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
// type, the name in the headline face and one square button. The two faces are the site's own files, asked
// for from this origin only, and the title's own letters come in the page (scripts/anton-caps.py), so it is right at
// the first paint; if the rest do not arrive the system faces named after them draw the page at once.
// Older Android WebViews discard whole declarations containing clamp() or min().
// Supply the simple values first so the page retains its margins.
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
.dek{font-size:1.3rem;line-height:1.25;letter-spacing:-.018em;text-wrap:pretty}
.go{display:flex;align-items:center;justify-content:center;margin-top:1.4rem;min-height:3.35rem;padding:.75rem 1rem;background:#0c1512;color:#ffd84d;font-weight:800;font-size:1.15rem;text-align:center;text-decoration:none}
.go:hover{text-decoration:underline;text-decoration-thickness:2px}
.note{font-size:.95rem;margin-top:.8rem;text-wrap:balance}
.links{border-top:3px solid #0c1512;margin-top:1.5rem;padding-top:.4rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1.1rem}
.links a{display:inline-flex;align-items:center;min-height:44px}
@media(max-height:540px){main{padding-top:.45rem}header{padding-bottom:.2rem;margin-bottom:.8rem}
h1{font-size:2.5rem;margin:.2rem 0 .3rem}.dek{font-size:1.05rem}.go{margin-top:.75rem}}
`

const style = styleFor(TITLE_FACES.brainFood.src)

// One anonymous visit, and nothing else. The counter reads text. Let fetch use its default text type so old WebViews
// can send it without a keepalive preflight.
const enhance = `(function(){
  var visit=document.querySelector('main').getAttribute('data-visit');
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
  'content-security-policy': `default-src 'none'; img-src 'self'; font-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; style-src ${hash(style)}; script-src ${hash(enhance)}`,
}

/** The plain page behind the Instagram link and /subscribe. It sends the reader to Substack's own page: this site's own
 *  form told readers they had joined when Substack had not added them (27 December 2026). */
export function signupPage(page: URL) {
  const secret = tallySecret()
  const visit = secret && JSON.stringify({
    event: 'visit', ...campaignSource(page.searchParams), token: tallyToken(secret, dayOf(new Date())),
  })
  const title = SITE.brainFood.short
  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | Make Your Mind Up</title><style>${style}</style></head>
<body><main${visit ? ` data-visit="${escape(visit)}"` : ''}>
  <header><a href="/" aria-label="Make Your Mind Up, home">${wordmark}</a></header>
  <h1>${escape(title)}</h1>
  <p class="kicker"><svg aria-hidden="true" width="31" height="16" viewBox="0 0 31 16" fill="currentColor"><path d="M8 8l6.06-3.5a7 7 0 1 0 0 7z"/><circle cx="17" cy="8" r="1.8"/><circle cx="23" cy="8" r="1.8"/><circle cx="29" cy="8" r="1.8"/></svg>Weekly digest</p>
  <p class="dek">Get the week’s best AI stories for the creative industries in one free email.</p>
  <a class="go" href="${escape(fallbackUrl(page))}" rel="noreferrer">${escape(SITE.footer.subscribe)}</a>
  <p class="note">${escape(SITE.brainFood.note)} <a href="/privacy">Privacy</a></p>
  <nav class="links" aria-label="More options"><a href="/">Read the latest Edition</a></nav>
</main><script>${enhance}</script></body></html>`
  return new Response(html, { headers: signupHeaders })
}
