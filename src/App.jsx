import { useState } from 'react'
import { CheckoutLayout } from './components/organisms/CheckoutLayout.jsx'
import { MobileTotalBar } from './components/organisms/MobileTotalBar.jsx'
import { TrustpilotMini } from './components/molecules/TrustpilotMini.jsx'
import { SummaryContents } from './components/organisms/SummaryContents.jsx'
import { SummarySidebar } from './components/organisms/SummarySidebar.jsx'
import paymentForm from './mocks/payment-form.json'
import {
  PAYMENT_FLOW_STEPS,
  PAYMENT_STEP_TITLES,
  getPaymentSummaryTree,
  getPaymentTotal,
  isPaymentStepValid,
} from './state/paymentFlow.js'
import { formatMoney } from './state/totals.js'
import { initialOrder } from './state/initialOrder.js'
import { useMatchMedia } from './state/useMatchMedia.js'
import { useOrder } from './state/useOrder.js'
import { PaymentDetailsStep } from './steps/payment-details/PaymentDetailsStep.jsx'
import { PaymentReviewStep } from './steps/payment-details/PaymentReviewStep.jsx'
import { PaymentStep } from './steps/payment/PaymentStep.jsx'
import { OrderPlaced } from './steps/placed/OrderPlaced.jsx'
import { paymentActionLabel } from './steps/payment/paymentMethods.js'

// Payment branch: an alternative checkout for paying an amount to TVP.
// Steps: 1 Your details (applicant, contact, payment details, consents), 2 Review, 3 Payment.
const LAST_STEP = PAYMENT_FLOW_STEPS.length

// Card (and no method yet) pays the amount; wallets keep their own label, such as "Pay with PayPal".
function payLabel(action, total) {
  return action === 'Place order' ? `Pay ${total}` : action
}

function App() {
  const { order, setOrder } = useOrder()
  const mobile = useMatchMedia('(max-width: 639px)')
  const [step, setStep] = useState(1)
  const [highestStep, setHighestStep] = useState(1)
  const [attempted, setAttempted] = useState(false)
  const [revealToken, setRevealToken] = useState(0)
  const [openGroups, setOpenGroups] = useState({})
  const summary = getPaymentSummaryTree(order)
  const total = formatMoney(getPaymentTotal(order))
  const checkingOut = step !== 'placed'
  const showDesktopSummary = checkingOut && !mobile

  function toggleGroup(id, open) {
    setOpenGroups((current) => ({
      ...current,
      [id]: open ?? !current[id],
    }))
  }

  const reachedStep = Math.max(highestStep, typeof step === 'number' ? step : 1)

  function leaveStep(nextStep) {
    setStep(nextStep)
    setAttempted(false)
    if (typeof nextStep === 'number') {
      setHighestStep((current) => Math.max(current, nextStep))
    }
  }

  function handleStep(number) {
    if (number === step || number > reachedStep) return
    leaveStep(number)
  }

  function handleNext() {
    if (!isPaymentStepValid(order, step)) {
      setAttempted(true)
      setRevealToken((current) => current + 1)
      return
    }
    if (step < LAST_STEP) leaveStep(step + 1)
    else if (step === LAST_STEP) leaveStep('placed')
  }

  function handleHome() {
    setOrder(structuredClone(initialOrder))
    setAttempted(false)
    setRevealToken(0)
    setOpenGroups({})
    setHighestStep(1)
    setStep(1)
  }

  function handleBack() {
    if (step === 'placed') leaveStep(LAST_STEP)
    else if (step > 1) leaveStep(step - 1)
  }

  const nextLabel = step === 2
    ? 'Continue to payment'
    : step === LAST_STEP
      ? payLabel(paymentActionLabel(order.payment.method), total)
      : 'Next step'

  const subtitle = step === 1
    ? paymentForm.subtitle
    : step === 2
      ? 'Check your details before you pay.'
      : ''

  return (
    <CheckoutLayout
      className={[
        step === 'placed' ? 'checkout-layout--placed' : '',
        checkingOut && mobile ? 'checkout-layout--with-mobile-bar' : '',
      ].filter(Boolean).join(' ')}
      title={PAYMENT_STEP_TITLES[step]}
      subtitle={subtitle}
      steps={PAYMENT_FLOW_STEPS}
      currentStep={step}
      reachedStep={reachedStep}
      onStepSelect={step === 'placed' ? undefined : handleStep}
      showBackLink={checkingOut || mobile}
      showNavigation={showDesktopSummary}
      nextEnabled={isPaymentStepValid(order, step)}
      nextLabel={nextLabel}
      onBack={step === 'placed' || step > 1 ? handleBack : undefined}
      onPrevious={handleBack}
      onNext={handleNext}
      sidebar={showDesktopSummary ? (
        <SummarySidebar total={total}>
          <SummaryContents summary={summary} openGroups={openGroups} onToggle={toggleGroup} />
        </SummarySidebar>
      ) : null}
      afterContent={checkingOut && mobile ? <TrustpilotMini /> : null}
      mobileBar={checkingOut && mobile ? (
        <MobileTotalBar
          total={total}
          summary={summary}
          nextEnabled={isPaymentStepValid(order, step)}
          nextLabel={nextLabel}
          onNext={handleNext}
        />
      ) : null}
    >
      {step === 1 ? <PaymentDetailsStep attempted={attempted} /> : null}
      {step === 2 ? <PaymentReviewStep onEdit={leaveStep} /> : null}
      {step === 3 ? <PaymentStep attempted={attempted} revealToken={revealToken} showPromo={false} /> : null}
      {step === 'placed' ? <OrderPlaced onHome={handleHome} copy={paymentForm.confirmation} /> : null}
    </CheckoutLayout>
  )
}

export default App
