import { describe, expect, it } from 'vitest'
import { initialOrder } from './initialOrder.js'
import { APPOINTMENT_OFFICES, appointmentDetailsErrors, getAppointmentSummaryTree, getAppointmentTotal } from './appointmentFlow.js'
import { formatDisplayDate } from './validation.js'

function withDetails(patch) {
  return { ...initialOrder, appointmentDetails: { ...initialOrder.appointmentDetails, ...patch } }
}

function daysFromToday(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return formatDisplayDate(date)
}

const complete = {
  officeId: APPOINTMENT_OFFICES[0].id,
  date: daysFromToday(2),
  hour: '0900',
  description: 'Passport photos',
  feeAccepted: true,
}

describe('appointment flow state', () => {
  it('lists the 9 VIP offices first, then the authorized locations', () => {
    expect(APPOINTMENT_OFFICES).toHaveLength(191)
    expect(APPOINTMENT_OFFICES[0].label).toBe('Atlanta, GA (3133 Maple Dr., Ste. 240)')
  })

  it('accepts complete details and flags each missing one', () => {
    expect(appointmentDetailsErrors(withDetails(complete))).toEqual({})
    expect(Object.keys(appointmentDetailsErrors(withDetails({})))).toEqual(
      ['officeId', 'date', 'hour', 'description', 'feeAccepted'],
    )
  })

  it('rejects past and malformed dates', () => {
    expect(appointmentDetailsErrors(withDetails({ ...complete, date: daysFromToday(-1) })).date)
      .toBe('Select today or a later date')
    expect(appointmentDetailsErrors(withDetails({ ...complete, date: '31/02/2027' })).date)
      .toBe('Enter a date as DD/MM/YYYY')
  })

  it('charges the $79 reservation fee', () => {
    expect(getAppointmentTotal()).toBe(79)
    expect(getAppointmentSummaryTree()[0]).toMatchObject({ label: 'Appointment reservation fee', price: '$79.00' })
  })
})
