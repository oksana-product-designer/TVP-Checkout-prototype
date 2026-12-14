import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import paymentForm from '../../mocks/payment-form.json'
import { getPaymentReviewDetails } from '../../state/paymentFlow.js'
import { useOrder } from '../../state/useOrder.js'
import { EditLink, ReviewRows } from '../review/ReviewStep.jsx'
import '../review/ReviewStep.css'

export function PaymentReviewStep({ onEdit }) {
  const { order } = useOrder()
  const details = getPaymentReviewDetails(order)

  return (
    <>
      <Card>
        <FormSection
          title="Your details"
          action={<EditLink name="Edit your details" onClick={() => onEdit(1)} />}
        >
          <ReviewRows rows={details.applicant} />
        </FormSection>
      </Card>
      <Card>
        <FormSection
          title={paymentForm.sectionTitle}
          action={<EditLink name="Edit payment details" onClick={() => onEdit(1)} />}
        >
          <ReviewRows rows={details.payment} />
        </FormSection>
      </Card>
    </>
  )
}
