import './pac.css'

/**
 * The Brain Food: Weekly Digest icon (Krish, 1 Dec 2026: "the icon restyled as an animated pacman for fun"): a mint or
 * ink circle that chomps three dots of brain food. Drawn in CSS, no artwork; it holds still for reduced motion.
 */
export function Pac({ className = '' }: { className?: string }) {
  return (
    <span className={'pac ' + className} aria-hidden="true">
      <i className="pac-body" />
      <span className="pac-dots">
        <b />
        <b />
        <b />
        <b />
      </span>
    </span>
  )
}
