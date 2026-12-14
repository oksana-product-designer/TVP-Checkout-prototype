import { useState } from 'react'
import { CheckoutLayout } from './components/organisms/CheckoutLayout.jsx'
import { MobileTotalBar } from './components/organisms/MobileTotalBar.jsx'
import { TrustpilotMini } from './components/molecules/TrustpilotMini.jsx'
import { SummaryContents } from './components/organisms/SummaryContents.jsx'
import { SummarySidebar } from './components/organisms/SummarySidebar.jsx'
import appointmentForm from './mocks/appointment-form.json'
import {
  APPOINTMENT_FLOW_STEPS,
  APPOINTMENT_STEP_TITLES,
  getAppointmentSummaryTree,
  getAppointmentTotal,
  isAppointmentStepValid,
} from './state/appointmentFlow.js'
import { formatMoney } from './state/totals.js'
import { initialOrder } from './state/initialOrder.js'
import { useMatchMedia } from './state/useMatchMedia.js'
import { useOrder } from './state/useOrder.js'
import { AppointmentDetailsStep } from './steps/appointment-details/AppointmentDetailsStep.jsx'
import { AppointmentReviewStep } from './steps/appointment-details/AppointmentReviewStep.jsx'
import { PaymentStep } from './steps/payment/PaymentStep.jsx'
import { OrderPlaced } from './steps/placed/OrderPlaced.jsx'
import { paymentActionLabel } from './steps/payment/paymentMethods.js'

// Appointment branch: book a visit to a TVP office and pay the reservation fee.
// Steps: 1 Your details (applicant, contact, appointment details, consents), 2 Review, 3 Payment.
const LAST_STEP = APPOINTMENT_FLOW_STEPS.length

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
  const summary = getAppointmentSummaryTree(order)
  const total = formatMoney(getAppointmentTotal(order))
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
    if (!isAppointmentStepValid(order, step)) {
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
    ? appointmentForm.subtitle
    : step === 2
      ? 'Check your details before you pay.'
      : ''

  return (
    <CheckoutLayout
      className={[
        step === 'placed' ? 'checkout-layout--placed' : '',
        checkingOut && mobile ? 'checkout-layout--with-mobile-bar' : '',
      ].filter(Boolean).join(' ')}
      title={APPOINTMENT_STEP_TITLES[step]}
      subtitle={subtitle}
      steps={APPOINTMENT_FLOW_STEPS}
      currentStep={step}
      reachedStep={reachedStep}
      onStepSelect={step === 'placed' ? undefined : handleStep}
      showBackLink={checkingOut || mobile}
      showNavigation={showDesktopSummary}
      nextEnabled={isAppointmentStepValid(order, step)}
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
          nextEnabled={isAppointmentStepValid(order, step)}
          nextLabel={nextLabel}
          onNext={handleNext}
        />
      ) : null}
    >
      {step === 1 ? <AppointmentDetailsStep attempted={attempted} /> : null}
      {step === 2 ? <AppointmentReviewStep onEdit={leaveStep} /> : null}
      {step === 3 ? <PaymentStep attempted={attempted} revealToken={revealToken} showPromo={false} /> : null}
      {step === 'placed' ? <OrderPlaced onHome={handleHome} copy={appointmentForm.confirmation} /> : null}
    </CheckoutLayout>
  )
}

export default App
