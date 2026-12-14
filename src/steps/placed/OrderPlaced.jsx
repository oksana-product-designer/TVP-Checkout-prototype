import orderReceived from '../../assets/order-received.svg'
import { Button } from '../../components/atoms/Button.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import './OrderPlaced.css'

const ORDER_COPY = {
  line: 'We sent your order details to your email.',
  followUp: 'A manager will contact you within 2–3 business days to discuss your order and guide you through the next steps.',
  action: 'Start a new order',
}

export function OrderPlaced({ onHome, copy = ORDER_COPY }) {
  return (
    <Card className="order-placed">
      <img className="order-placed__art" src={orderReceived} alt="" width="184" height="136" />
      <div className="order-placed__copy">
        <h2 className="order-placed__thanks">Thank you for choosing Travel Visa Pro!</h2>
        <p className="order-placed__line">{copy.line}</p>
        {copy.followUp ? (
          <p className="order-placed__line order-placed__follow-up">{copy.followUp}</p>
        ) : null}
      </div>
      <Button label={copy.action} onClick={onHome} />
    </Card>
  )
}
