import { Icon } from '../../assets/icons/Icons.jsx'
import { ButtonGroup } from '../../components/molecules/ButtonGroup.jsx'
import { ButtonGroupItem } from '../../components/molecules/ButtonGroupItem.jsx'
import packages from '../../mocks/packages.json'
import { applicantsLabel } from '../../state/totals.js'
import './RemainingApplicantsMessage.css'

const choices = packages.filter((item) => item.perApplicant)

function choiceLabel(item) {
  return `${item.name} (${item.price ? `$${item.price} per applicant` : 'free'})`
}

// Shown when Executive Club is chosen for more applicants than it covers.
export function RemainingApplicantsMessage({ ref, count, value, onChange }) {
  return (
    <div className="remaining-applicants" ref={ref}>
      <div className="remaining-applicants__message">
        <Icon name="info" className="remaining-applicants__icon" />
        <p className="remaining-applicants__text" role="status">
          Executive Club covers 2 applicants. Choose a package for the other {applicantsLabel(count)}.
        </p>
      </div>
      <ButtonGroup
        className="remaining-applicants__choices"
        label={`Package for the other ${applicantsLabel(count)}`}
        value={value}
        onChange={onChange}
      >
        {choices.map((item) => (
          <ButtonGroupItem key={item.id} value={item.id} label={choiceLabel(item)} />
        ))}
      </ButtonGroup>
    </div>
  )
}
