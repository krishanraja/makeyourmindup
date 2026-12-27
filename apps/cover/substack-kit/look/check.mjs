// Which of the new covers are live on Substack. It reads each post's public page data and nothing else, so it needs no
// sign-in and can be run by anybody:  node substack-kit/look/check.mjs
// The covers this folder draws are the only 1800 x 1200 pictures the publication has, and Substack keeps a picture's
// size in its address, so the size in the address says whether the new cover is up.
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

const covers = JSON.parse(readFileSync(fileURLToPath(new URL('./covers.json', import.meta.url)), 'utf8')), left = [], failed = []
let live = 0
for (const c of covers) {
  try {
    const res = await fetch('https://home.makeyourmindup.ai/api/v1/posts/' + c.slug, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error('answered ' + res.status)
    const post = await res.json()
    if (/_1800x1200\.(png|jpe?g|webp)$/.test(post.cover_image ?? '')) live++
    else left.push(c.i + 1 + '. ' + c.title)
  } catch (e) { failed.push(c.i + 1 + '. ' + c.title + ' (' + e.message + ')') }
  await new Promise(r => setTimeout(r, 300))
}
console.log(live + ' of ' + covers.length + ' new covers are live.')
if (left.length) console.log('\nStill the old picture:\n' + left.join('\n'))
if (failed.length) console.log('\nCould not be read:\n' + failed.join('\n'))
process.exitCode = left.length || failed.length ? 1 : 0
