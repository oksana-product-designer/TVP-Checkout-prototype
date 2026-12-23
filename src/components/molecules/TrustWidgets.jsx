import compliance from '../../mocks/compliance.json'
import { TrustpilotMini } from './TrustpilotMini.jsx'
import './TrustWidgets.css'

// Trustpilot Mini with the BBB seal to its right; the seal goes underneath when there is no room.
export function TrustWidgets() {
  return (
    <div className="trust-widgets">
      <TrustpilotMini />
      <img
        className="trust-widgets__bbb"
        src={compliance.bbb.image}
        alt={compliance.bbb.alt}
        width="191"
        height="40"
      />
    </div>
  )
}
