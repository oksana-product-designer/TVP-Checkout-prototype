import { describe, expect, it } from 'vitest'
import { initialOrder } from './initialOrder.js'
import { addressRequired, deliveryErrors, returnShippingOptions, SHOW_DELIVERY_ADDRESS } from './validation.js'

describe('delivery validation', () => {
  it('requires a drop-off and a pickup location for TVP office options', () => {
    const order = structuredClone(initialOrder)
    order.delivery.inboundShippingId = 'vip-office'
    order.delivery.returnShippingId = 'return-authorized-location'

    expect(deliveryErrors(order)).toMatchObject({
      dropOffLocationId: 'Select a drop-off location',
      pickupLocationId: 'Select a pickup location',
    })

    order.delivery.dropOffLocationId = 'vip-atlanta-ga-3133-maple-dr-ste-240'
    order.delivery.pickupLocationId = 'auth-huntsville-al-4100-market-st-ste-100'
    const errors = deliveryErrors(order)
    expect(errors.dropOffLocationId).toBeUndefined()
    expect(errors.pickupLocationId).toBeUndefined()
  })

  it('rejects a location from the other list', () => {
    const order = structuredClone(initialOrder)
    order.delivery.inboundShippingId = 'authorized-location'
    order.delivery.dropOffLocationId = 'vip-atlanta-ga-3133-maple-dr-ste-240'

    expect(deliveryErrors(order).dropOffLocationId).toBe('Select a drop-off location')
  })

  it('keeps the hidden address rules: which method pairs need an address', () => {
    expect(addressRequired({ inboundShippingId: 'fedex-2nd-day', returnShippingId: 'return-vip-office' }, true)).toBe(true)
    expect(addressRequired({ inboundShippingId: 'vip-office', returnShippingId: 'return-vip-office' }, true)).toBe(false)
    expect(addressRequired({ inboundShippingId: 'ship-on-my-own', returnShippingId: 'return-authorized-location' }, true)).toBe(false)
    expect(addressRequired({ inboundShippingId: 'vip-office', returnShippingId: 'prepaid-label' }, true)).toBe(true)
    expect(addressRequired({ inboundShippingId: 'fedex-2nd-day', returnShippingId: 'fedex-2nd-day' }, false)).toBe(false)
  })

  it.skipIf(SHOW_DELIVERY_ADDRESS)('does not offer or accept a FedEx return while the address form is hidden', () => {
    const ids = returnShippingOptions().map((item) => item.id)
    expect(ids).not.toContain('fedex-2nd-day')
    expect(ids).toContain('prepaid-label')

    const order = structuredClone(initialOrder)
    order.delivery.inboundShippingId = 'fedex-2nd-day'
    order.delivery.returnShippingId = 'fedex-2nd-day'
    expect(deliveryErrors(order).returnShippingId).toBe('Select how to ship this back to you')
  })
})
