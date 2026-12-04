import { useState } from 'react'
import { Icon } from '../../assets/icons/Icons.jsx'
import { Button } from '../../components/atoms/Button.jsx'
import { CardPaymentFields } from './CardPaymentFields.jsx'
import { PAYMENT_METHODS } from './paymentMethods.js'
import { WalletPaymentPanel } from './WalletPaymentPanel.jsx'
import './BraintreeDropIn.css'

// A visual stand-in for the Braintree Drop-in UI as used on travelvisapro.com: no Braintree
// script and no real payment. It opens on the "Choose a way to pay" list; picking a method
// opens its sheet. Colors, type and spacing come from our tokens.

function CardMark() {
  return (
    <svg className="braintree-dropin__card-mark" width="48" height="30" viewBox="0 0 48 30" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="46" height="28" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect x="7" y="9" width="12" height="7" rx="1" fill="currentColor" />
      <circle cx="40" cy="7" r="2.5" fill="currentColor" />
      <rect x="7" y="19" width="34" height="3" rx="1.5" fill="currentColor" />
      <rect x="7" y="24" width="4" height="2" rx="1" fill="currentColor" />
      <rect x="13" y="24" width="4" height="2" rx="1" fill="currentColor" />
    </svg>
  )
}

function MethodMark({ method }) {
  if (!method.mark) return <CardMark />
  return (
    <span className={method.markPill ? 'braintree-dropin__pill' : undefined}>
      <img className="braintree-dropin__mark" src={method.mark} alt="" />
    </span>
  )
}

export function BraintreeDropIn({ payment, errors, revealToken = 0, onMethod, onCardNumber, onExpiration, onCvv }) {
  // The list stays open only until the next Place order click (a new revealToken), so the
  // chosen method's errors are never hidden behind the list.
  const [choosingAt, setChoosingAt] = useState(null)
  const method = PAYMENT_METHODS.find((item) => item.id === payment.method)
  const choosing = choosingAt !== null && choosingAt === revealToken

  if (!method || choosing) {
    return (
      <div className="braintree-dropin">
        <p className="braintree-dropin__heading" id="braintree-dropin-heading">Choose a way to pay</p>
        <ul
          className={['braintree-dropin__options', errors.method ? 'braintree-dropin__options--error' : ''].filter(Boolean).join(' ')}
          aria-labelledby="braintree-dropin-heading"
          aria-describedby={errors.method ? 'braintree-dropin-error' : undefined}
        >
          {PAYMENT_METHODS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="braintree-dropin__option"
                aria-current={item.id === payment.method ? 'true' : undefined}
                onClick={() => {
                  onMethod(item.id)
                  setChoosingAt(null)
                }}
              >
                <span className="braintree-dropin__mark-slot"><MethodMark method={item} /></span>
                <span className="braintree-dropin__option-label">{item.label}</span>
                {item.id === payment.method ? <Icon name="check" className="braintree-dropin__current" /> : null}
              </button>
            </li>
          ))}
        </ul>
        {errors.method ? (
          <p id="braintree-dropin-error" className="braintree-dropin__error" role="alert">{errors.method}</p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="braintree-dropin">
      <section className="braintree-dropin__sheet" aria-label={method.sheetTitle}>
        <div className="braintree-dropin__sheet-header">
          <span className="braintree-dropin__mark-slot"><MethodMark method={method} /></span>
          <span className="braintree-dropin__sheet-title">{method.sheetTitle}</span>
        </div>
        <div className="braintree-dropin__sheet-body">
          {method.id === 'card' ? (
            <CardPaymentFields
              cardNumber={payment.cardNumber}
              expiration={payment.expiration}
              cvv={payment.cvv}
              errors={errors}
              onCardNumber={onCardNumber}
              onExpiration={onExpiration}
              onCvv={onCvv}
            />
          ) : (
            <WalletPaymentPanel logo={method.logo} explanation={method.explanation} />
          )}
        </div>
      </section>
      {/* Drop-in's way back to the method list: a full-width gray strip under the sheet. */}
      <div className="braintree-dropin__back">
        <Button
          type="Link"
          label="Choose another way to pay"
          showLeadingIcon
          leadingIcon="arrow-left"
          onClick={() => setChoosingAt(revealToken)}
        />
      </div>
      <p className="payment-step__copy">{method.legal}</p>
    </div>
  )
}
