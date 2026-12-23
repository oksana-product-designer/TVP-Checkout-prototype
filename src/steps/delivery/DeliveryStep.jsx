import { useEffect } from 'react'
import { Checkbox } from '../../components/atoms/Checkbox.jsx'
import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import cities from '../../mocks/cities.json'
import shippingMethods from '../../mocks/shipping-methods.json'
import states from '../../mocks/states.json'
import tvpLocations from '../../mocks/tvp-locations.json'
import { prefillDelivery } from '../../state/deliveryPrefill.js'
import { useOrder } from '../../state/useOrder.js'
import {
  activeDelivery,
  addressRequired,
  deliveryErrors,
  digitalDeliveryText,
  dropOffLocations,
  formatPhone,
  formatZip,
  isDigitalOnly,
  mixedDeliveryText,
  pickupLocations,
  returnShippingOptions,
  validateField,
  validateFullName,
} from '../../state/validation.js'
import './DeliveryStep.css'

// The placeholder names the list, so the user can tell VIP offices from authorized locations.
function locationPlaceholder(list) {
  return list === tvpLocations.vipOffices ? 'Search VIP offices' : 'Search authorized locations'
}

export function DeliveryStep({ attempted = false }) {
  const { order, setOrder } = useOrder()
  // Only the choices that count for this order: see activeDelivery.
  const delivery = activeDelivery(order)
  const digitalOnly = isDigitalOnly(order)
  const mixedText = mixedDeliveryText(order)
  const address = delivery.address
  const addressActive = addressRequired(delivery)
  const errors = attempted ? deliveryErrors(order) : {}
  const phoneMessage = validateField('phone', address.phone)
  const phoneError = addressActive && phoneMessage && (attempted || address.phone) ? phoneMessage : ''
  const nameMessage = validateFullName(address.fullName)
  const nameError = addressActive && nameMessage && (attempted || address.fullName) ? nameMessage : ''
  const shipping = !digitalOnly || delivery.printedCopies
  const dropOffList = dropOffLocations(delivery)
  const pickupList = pickupLocations(delivery)
  const locationsTitle = dropOffList && pickupList
    ? 'Drop-off and pickup'
    : dropOffList ? 'Drop-off location' : 'Pickup location'

  useEffect(() => {
    if (!shipping) return
    setOrder(prefillDelivery)
  }, [shipping, order.corporate.status, order.corporate.accountNumber, order.corporate.hasAccount, setOrder])

  function patchDelivery(patch) {
    setOrder((current) => ({
      ...current,
      delivery: { ...current.delivery, ...patch },
    }))
  }

  // Keeps the chosen locations valid for the current methods, and fills an empty pickup location
  // with the drop-off location when that office is offered for the return too.
  function patchMethods(patch) {
    setOrder((current) => {
      const next = { ...current.delivery, ...patch }
      const dropOff = dropOffLocations(next)
      const pickup = pickupLocations(next)
      if (!dropOff?.some((item) => item.id === next.dropOffLocationId)) next.dropOffLocationId = ''
      if (!pickup?.some((item) => item.id === next.pickupLocationId)) next.pickupLocationId = ''
      if (!next.pickupLocationId && pickup?.some((item) => item.id === next.dropOffLocationId)) {
        next.pickupLocationId = next.dropOffLocationId
      }
      return { ...current, delivery: next }
    })
  }

  // A new drop-off location also updates the pickup location while the two still match (or pickup is empty).
  function chooseDropOff(id) {
    setOrder((current) => {
      const previous = current.delivery.dropOffLocationId
      const next = { ...current.delivery, dropOffLocationId: id }
      const pickup = pickupLocations(next)
      const pickupFollows = !next.pickupLocationId || next.pickupLocationId === previous
      if (pickupFollows && pickup?.some((item) => item.id === id)) next.pickupLocationId = id
      return { ...current, delivery: next }
    })
  }


  function patchAddress(patch) {
    setOrder((current) => ({
      ...current,
      delivery: {
        ...current.delivery,
        address: { ...current.delivery.address, ...patch },
      },
    }))
  }

  const returnField = (
    <InputField
      className="delivery-step__method"
      type="Select"
      label={shippingMethods.questions.return}
      required
      value={delivery.returnShippingId}
      options={returnShippingOptions()}
      placeholder="Select"
      errorMessage={errors.returnShippingId || ''}
      onChange={(event) => patchMethods({ returnShippingId: event.target.value })}
    />
  )

  return (
    <>
      <Card>
        <FormSection title="Documents delivery">
          {digitalOnly ? (
            <>
              <p className="delivery-step__text">
                <strong>Delivered digitally:</strong> {digitalDeliveryText(order)} <strong>Free</strong>
              </p>
              <Checkbox
                label="I'd like printed documents shipped to me"
                checked={Boolean(delivery.printedCopies)}
                onChange={(event) => patchDelivery({ printedCopies: event.target.checked })}
              />
              {delivery.printedCopies ? (
                <FormRow>
                  {returnField}
                  <div className="delivery-step__slot" aria-hidden="true" />
                </FormRow>
              ) : null}
            </>
          ) : (
            <FormRow>
              <InputField
                className="delivery-step__method"
                type="Select"
                label={shippingMethods.questions.inbound}
                required
                value={delivery.inboundShippingId}
                options={shippingMethods.inbound}
                placeholder="Select"
                errorMessage={errors.inboundShippingId || ''}
                onChange={(event) => patchMethods({ inboundShippingId: event.target.value })}
              />
              {returnField}
            </FormRow>
          )}
          {mixedText ? <p className="delivery-step__text">{mixedText}</p> : null}
        </FormSection>
      </Card>
      {dropOffList || pickupList ? (
        <Card>
          <FormSection title={locationsTitle}>
            {/* A single location sits in the left column; an empty slot after it keeps it at half width. */}
            <FormRow>
              {dropOffList ? (
                <InputField
                  className="delivery-step__method"
                  type="Select"
                  label="Drop-off location"
                  required
                  value={delivery.dropOffLocationId}
                  options={dropOffList}
                  placeholder={locationPlaceholder(dropOffList)}
                  errorMessage={errors.dropOffLocationId || ''}
                  onChange={(event) => chooseDropOff(event.target.value)}
                />
              ) : null}
              {pickupList ? (
                <InputField
                  className="delivery-step__method"
                  type="Select"
                  label="Pickup location"
                  required
                  value={delivery.pickupLocationId}
                  options={pickupList}
                  placeholder={locationPlaceholder(pickupList)}
                  errorMessage={errors.pickupLocationId || ''}
                  onChange={(event) => patchDelivery({ pickupLocationId: event.target.value })}
                />
              ) : null}
              {dropOffList && pickupList ? null : <div className="delivery-step__slot" aria-hidden="true" />}
            </FormRow>
          </FormSection>
        </Card>
      ) : null}
      {addressActive ? (
      <Card>
        <FormSection title="Delivery address">
          <FormRow>
            <InputField
              label="Full name"
              required
              value={address.fullName}
              errorMessage={nameError}
              onChange={(event) => patchAddress({ fullName: event.target.value })}
            />
            <InputField
              label="Phone number"
              required
              value={address.phone}
              errorMessage={phoneError}
              onChange={(event) => patchAddress({ phone: formatPhone(event.target.value) })}
            />
          </FormRow>
          <InputField
            label="Company"
            value={address.company}
            onChange={(event) => patchAddress({ company: event.target.value })}
          />
          <InputField
            label="Street address"
            required
            value={address.street}
            errorMessage={errors.street || ''}
            onChange={(event) => patchAddress({ street: event.target.value })}
          />
          <FormRow>
            <InputField
              label="City"
              required
              value={address.city}
              options={cities}
              errorMessage={errors.city || ''}
              onChange={(event) => patchAddress({ city: event.target.value })}
              onSelectOption={(option) => {
                const patch = { city: option.city }
                if (states.some((item) => item.id === option.state)) patch.state = option.state
                patchAddress(patch)
              }}
            />
            <InputField
              type="Select"
              label="State"
              required
              value={address.state}
              options={states}
              placeholder="Select"
              errorMessage={errors.state || ''}
              onChange={(event) => patchAddress({ state: event.target.value })}
            />
          </FormRow>
          <FormRow>
            <InputField label="Country" required value="United States" disabled />
            <InputField
              label="Zip code"
              required
              value={address.zip}
              errorMessage={errors.zip || ''}
              onChange={(event) => patchAddress({ zip: formatZip(event.target.value) })}
            />
          </FormRow>
        </FormSection>
      </Card>
      ) : null}
    </>
  )
}
