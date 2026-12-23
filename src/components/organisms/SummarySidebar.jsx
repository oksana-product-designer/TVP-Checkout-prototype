import { AssuranceItem } from '../molecules/AssuranceItem.jsx'
import { TrustWidgets } from '../molecules/TrustWidgets.jsx'
import { OrderSummary } from './OrderSummary.jsx'
import './SummarySidebar.css'

export function SummarySidebar({ className = '', ...summaryProps }) {
  return (
    <aside className={['summary-sidebar', className].filter(Boolean).join(' ')}>
      <OrderSummary {...summaryProps} />
      <div className="summary-sidebar__assurances">
        <AssuranceItem icon="verified-shield" label="Safe and secure payment" />
        <AssuranceItem icon="money-back" label="14-day money-back guarantee" />
      </div>
      <div className="summary-sidebar__trustpilot">
        <TrustWidgets />
      </div>
    </aside>
  )
}
