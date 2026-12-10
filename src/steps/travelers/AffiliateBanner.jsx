import { Card } from '../../components/organisms/Card.jsx'
import affiliate from '../../mocks/affiliate.json'
import './AffiliateBanner.css'

// The banner is hidden in the prototype for now (still in Figma). Set to true to show it again.
export const SHOW_AFFILIATE_BANNER = false

export function AffiliateBanner() {
  if (!SHOW_AFFILIATE_BANNER) return null
  return (
    <Card className="affiliate-banner">
      <img className="affiliate-banner__logo" src={affiliate.logo} alt={affiliate.name} />
      <p className="affiliate-banner__description">{affiliate.description}</p>
    </Card>
  )
}
