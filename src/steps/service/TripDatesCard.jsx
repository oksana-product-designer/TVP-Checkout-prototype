import { useRef, useState } from 'react'
import { InputFieldV2 } from '../../components/atoms/InputFieldV2.jsx'
import { Calendar } from '../../components/molecules/Calendar.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import {
  formatDisplayDate,
  parseDisplayDate,
  validatePassportBackDate,
} from '../../state/validation.js'
import './TripDatesCard.css'

export function DateField({
  id,
  className = 'trip-dates__field',
  label,
  required = false,
  value,
  errorMessage,
  open,
  onOpen,
  onClose,
  onChange,
}) {
  const rootRef = useRef(null)
  const [month, setMonth] = useState(() => parseDisplayDate(value) || new Date())

  function openCalendar() {
    if (!open) setMonth(parseDisplayDate(value) || new Date())
    onOpen()
    const input = rootRef.current?.querySelector('input')
    if (input && document.activeElement !== input) input.focus()
  }

  return (
    <div
      className={['date-field', className, open ? 'date-field--open' : ''].filter(Boolean).join(' ')}
      ref={rootRef}
      onClick={(event) => {
        if (event.target.closest('.date-field__popover')) return
        openCalendar()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <InputFieldV2
        id={id}
        type="Date"
        label={label}
        required={required}
        value={value}
        errorMessage={errorMessage}
        onChange={(event) => onChange(event.target.value)}
        onFocus={openCalendar}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget)) onClose()
        }}
      />
      {open ? (
        <div
          className="date-field__popover"
          role="dialog"
          aria-label={label}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => event.stopPropagation()}
        >
          <Calendar
            month={month}
            onMonthChange={setMonth}
            selected={parseDisplayDate(value)}
            disablePast
            onSelect={(date) => {
              onChange(formatDisplayDate(date))
              onClose()
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

export function TripDatesCard({
  passportBackDate,
  showErrors = false,
  onChange,
}) {
  const [openField, setOpenField] = useState(null)
  const passportError = showErrors ? validatePassportBackDate(passportBackDate) : null

  return (
    <Card>
      <FormSection title="Timeline">
        <DateField
          id="passport-back-date"
          label="Date you need the documents back"
          required
          value={passportBackDate}
          errorMessage={passportError || ''}
          open={openField === 'passport'}
          onOpen={() => setOpenField('passport')}
          onClose={() => setOpenField((current) => (current === 'passport' ? null : current))}
          onChange={(value) => onChange('passportBackDate', value)}
        />
      </FormSection>
    </Card>
  )
}
