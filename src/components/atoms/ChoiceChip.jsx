import { Icon } from '../../assets/icons/Icons.jsx'
import './ChoiceChip.css'

// The Toggle variant shows or hides more chips: styled as a Text link, no icon.
export function ChoiceChip({
  variant = 'Choice',
  expanded = false,
  label,
  selected = false,
  disabled = false,
  className = '',
  onClick,
}) {
  const toggle = variant === 'Toggle'
  const classes = [
    'choice-chip',
    toggle ? 'choice-chip--toggle' : '',
    selected ? 'choice-chip--filled' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={toggle ? undefined : selected}
      aria-expanded={toggle ? expanded : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {toggle ? null : (
        <span className="choice-chip__icon">
          <Icon name={selected ? 'check' : 'plus'} />
        </span>
      )}
      {label}
    </button>
  )
}
