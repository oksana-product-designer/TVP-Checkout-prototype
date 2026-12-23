import compliance from '../../mocks/compliance.json'
import './Footer.css'

// Figma "Footer / Desktop" and "Footer / Mobile" (Components page, 498:16223 and 498:16224).
// The BBB seal sits next to Trustpilot instead (TrustWidgets).
export function Footer({ className = '' }) {
  return (
    <footer className={['footer', className].filter(Boolean).join(' ')}>
      <div className="footer__inner">
        <div className="footer__header">
          <h2 className="footer__title">{compliance.title}</h2>
          <p className="footer__subtitle">{compliance.subtitle}</p>
        </div>
        <ul className="footer__badges">
          {compliance.badges.map((badge) => (
            <li key={badge.id} className="footer__badge">
              <img className="footer__badge-image" src={badge.image} alt="" width="64" height="64" />
              <p className="footer__badge-name">{badge.name}</p>
              <p className="footer__badge-description">{badge.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
