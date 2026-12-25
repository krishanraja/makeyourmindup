import { sendingUntil } from '@/lib/sending'
import { BrainFoodPromise } from '@/components/edition/Subscribe'
import { SITE } from '@/lib/content'
import { SectionPage } from '@/components/edition/SectionPage'
import { pageMeta, publication } from '@/lib/discovery'
import './why.css'

// The manifesto (Ruling of 2 Dec 2026: "a manifesto accessible in my voice, that makes it really clear why this is
// different, who its for and what you'll get out of it"). The publication speaks as "we" and never names its owner (the kill
// list's personal_name veto). The three lines under "Why it exists" and "What makes it different" are the approved
// canon of 27 Nov 2026 (docs/NORTH_STAR.md), word for word.
export const metadata = pageMeta('/why', 'Why makeyourmindup exists | ' + publication,
  'Who makeyourmindup is for, what makes it different and what you get: AI news for the creative industries, every morning.', '/opengraph-image', 'Why makeyourmindup exists')

export const revalidate = 900

export default async function Page() {
  const until = await sendingUntil()
  return <SectionPage paper="coral" title={<>Why <span className="mf-name">make<wbr />your<wbr />mind<wbr />up</span> exists</>} crumb={{ name: 'Why us', path: '/why' }}>
    <div className="mf">
      <p className="mf-lede">AI is changing how creative work gets made and paid for: who gets paid, what it costs, who wins the market. Most coverage either sells you the tools or warns you off them. We&apos;d rather show you how the money moves and let you decide.</p>

      <h2>Why it exists</h2>
      <p>makeyourmindup exists so the people who make the work, and the businesses around them, use AI rather than get used by it: what it lets them make, earn and express, and who gets paid.</p>

      <h2>Who it&apos;s for</h2>
      <p>People who make the work, or make the calls, in <b>music, film and TV, gaming, sport, publishing and media, and art and design</b>. You don&apos;t need to be technical. We explain every technical term in plain English.</p>

      <h2>What makes it different</h2>
      <p>We don&apos;t hand you a verdict. Every piece climbs five whys from one story to how the money moves, so you make your own mind up. Positive about what AI lets makers do, honest about who gets paid.</p>

      <h2>What you get</h2>
      <ul>
        <li><b>Every morning, three stories</b>AI news from the creative industries, each picked because it gives you an idea, another angle or a question worth thinking about. We check the facts in every headline and summary against the original source.</li>
        <li><b>Our pieces</b>One story taken apart, step by step, until you can see where the money goes. Each one comes with a diagram.</li>
        <li><b>{SITE.brainFood.name}</b><BrainFoodPromise until={until} /></li>
      </ul>

      <h2>What you won&apos;t get</h2>
      <p>Predictions, hype, a lecture at the end, numbers without a source we can name, or jargon we haven&apos;t explained.</p>

      <div className="mf-row">
        <a className="mf-go" href="/">Latest edition</a>
        <a className="mf-ghost" href="/?subscribe">Brain Food</a>
      </div>
    </div>
  </SectionPage>
}
