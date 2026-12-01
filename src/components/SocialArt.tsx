import { Portrait } from './Portrait'
import { PEOPLE, RENEE_ID } from '../data/people'

const renee = PEOPLE.find((p) => p.id === RENEE_ID)!

export const IG_SLIDES = [
  { id: 'meet', alt: 'Slide 1: Renée Alvarez’s illustrated portrait with the words “Meet Renée. LEAD 2021. Health data analyst.”' },
  { id: 'quote', alt: 'Slide 2: Quote from Renée: “My LEAD placement was a spreadsheet nobody wanted. It turned into my career.”' },
  { id: 'ask', alt: 'Slide 3: Ask Renée about moving from a nonprofit placement into data, what SQL to learn first, and résumés for analyst roles.' },
  { id: 'cta', alt: 'Slide 4: Career conversation, Thursday December 10, 6 PM Central, virtual. Find Renée on LEAD Connect.' },
] as const

export function IgSlide({ index }: { index: number }) {
  const s = IG_SLIDES[index]
  switch (s.id) {
    case 'meet':
      return (
        <div className="ig ig-meet" role="img" aria-label={s.alt}>
          <span className="ig-series">LEAD Beyond the Summer</span>
          <div className="ig-meet-art"><Portrait spec={renee.portrait} size="100%" shape="arch" /></div>
          <p className="ig-meet-h">Meet Renée.</p>
          <p className="ig-meet-sub">LEAD 2021 · Health data analyst</p>
        </div>
      )
    case 'quote':
      return (
        <div className="ig ig-quote" role="img" aria-label={s.alt}>
          <span className="ig-series">LEAD Beyond the Summer</span>
          <p className="ig-quote-q">“My LEAD placement was a spreadsheet nobody wanted. It turned into my career.”</p>
          <p className="ig-quote-by"><Portrait spec={renee.portrait} size={44} /> Renée Alvarez</p>
        </div>
      )
    case 'ask':
      return (
        <div className="ig ig-ask" role="img" aria-label={s.alt}>
          <span className="ig-series">LEAD Beyond the Summer</span>
          <p className="ig-ask-h">Ask Renée about</p>
          <ul>
            <li>Turning a placement into a data job</li>
            <li>Which SQL to learn first</li>
            <li>Résumés for analyst roles</li>
          </ul>
        </div>
      )
    case 'cta':
      return (
        <div className="ig ig-cta" role="img" aria-label={s.alt}>
          <span className="ig-series">LEAD Beyond the Summer</span>
          <div className="ig-cal"><span>Dec</span><strong>10</strong></div>
          <p className="ig-cta-h">Career conversation: getting into health data</p>
          <p className="ig-cta-meta">Thu · 6 PM CT · Virtual · Free</p>
          <p className="ig-cta-link">Find Renée on LEAD Connect</p>
        </div>
      )
  }
}
