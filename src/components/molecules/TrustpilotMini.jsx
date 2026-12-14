import trustpilot from '../../mocks/trustpilot.json'
import './TrustpilotMini.css'

// Static stand-in for Trustpilot's "Mini" TrustBox. The real widget is rendered by
// Trustpilot's script; the prototype uses mock data only, so no script is loaded here.
export function TrustpilotMini({ className = '' }) {
  const { trustScore, reviewCount, profileUrl } = trustpilot
  const filled = Math.round(trustScore)
  const reviews = reviewCount.toLocaleString('en-US')

  return (
    <a
      className={['trustpilot-mini', className].filter(Boolean).join(' ')}
      href={profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Trustpilot: TrustScore ${trustScore} out of 5, ${reviews} reviews (opens in a new tab)`}
    >
      <img className="trustpilot-mini__logo" src="/trustpilot/logo.svg" alt="" width="124" height="28" />
      <span className="trustpilot-mini__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <img
            key={n}
            src={n <= filled ? '/trustpilot/star-filled.svg' : '/trustpilot/star-empty.svg'}
            alt=""
            width="32"
            height="32"
          />
        ))}
      </span>
      <span className="trustpilot-mini__score" aria-hidden="true">
        TrustScore <strong>{trustScore}</strong>
        <span className="trustpilot-mini__separator">|</span>
        <strong>{reviews}</strong> reviews
      </span>
    </a>
  )
}
