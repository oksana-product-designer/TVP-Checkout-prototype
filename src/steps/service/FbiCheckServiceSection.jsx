import { InputField } from '../../components/atoms/InputField.jsx'
import fbiCheck from '../../mocks/fbi-check.json'

// There is one FBI service, so it is shown but cannot be changed.
export function FbiCheckServiceSection() {
  const { service } = fbiCheck

  return (
    <InputField
      type="Select"
      label="Service"
      disabled
      value={service.id}
      options={[{ id: service.id, label: `${service.label} ($${service.price})` }]}
    />
  )
}
