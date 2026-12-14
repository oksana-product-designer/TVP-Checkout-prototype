import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import { useOrder } from '../../state/useOrder.js'
import { paymentErrors } from '../../state/validation.js'
import { BraintreeDropIn } from './BraintreeDropIn.jsx'
import { PromoSection } from './PromoSection.jsx'
import './PaymentStep.css'

function fieldError(attempted, value, message) {
  if (!message) return ''
  return attempted || String(value || '') ? message : ''
}

export function PaymentStep({ attempted = false, revealToken = 0, showPromo = true }) {
  const { order, setOrder } = useOrder()
  const payment = order.payment
  const found = paymentErrors(order)
  const errors = {
    method: attempted ? found.method || '' : '',
    cardNumber: attempted ? found.cardNumber || '' : '',
    expiration: attempted ? found.expiration || '' : '',
    cvv: fieldError(attempted, payment.cvv, found.cvv),
  }

  function patchPayment(patch) {
    setOrder((current) => ({
      ...current,
      payment: { ...current.payment, ...patch },
    }))
  }

  return (
    <>
      {showPromo ? <PromoSection /> : null}
      <Card>
        <FormSection className="payment-step__details" showHeader={false}>
          <BraintreeDropIn
            payment={payment}
            revealToken={revealToken}
            errors={errors}
            onMethod={(value) => patchPayment({ method: value })}
            onCardNumber={(cardNumber) => patchPayment({ cardNumber })}
            onExpiration={(expiration) => patchPayment({ expiration })}
            onCvv={(cvv) => patchPayment({ cvv })}
          />
        </FormSection>
      </Card>
    </>
  )
}
