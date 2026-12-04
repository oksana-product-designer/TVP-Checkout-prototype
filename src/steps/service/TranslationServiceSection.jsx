import { InputField } from '../../components/atoms/InputField.jsx'
import { ButtonGroup } from '../../components/molecules/ButtonGroup.jsx'
import { ButtonGroupItem } from '../../components/molecules/ButtonGroupItem.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import translation from '../../mocks/translation.json'
import { translationFieldError } from '../../state/validation.js'
import './TranslationServiceSection.css'

const LEVEL_LABEL = 'Service level'

export function TranslationServiceSection({ languageField, selection, service, showErrors = false, onChange }) {
  const pagesError = showErrors ? translationFieldError(selection, service, 'pages') : null
  // Processing time follows the pages and the service level, so it shows one option and cannot be changed.
  const time = translation.processingTimes[service.level]?.[service.pages] || ''

  return (
    <div className="translation-service">
      <FormRow>
        {languageField}
        <InputField
          type="Select"
          label="Number of pages to be translated"
          required
          value={service.pages}
          options={translation.pageCounts}
          errorMessage={pagesError || ''}
          infoIcon
          infoText={translation.morePagesNote}
          onChange={(event) => onChange({ pages: event.target.value })}
        />
      </FormRow>
      <FormRow>
        <div className="translation-service__question">
          <span className="translation-service__label" aria-hidden="true">{LEVEL_LABEL}</span>
          <ButtonGroup
            label={LEVEL_LABEL}
            value={service.level}
            onChange={(value) => onChange({ level: value })}
          >
            {translation.serviceLevels.map((level) => (
              <ButtonGroupItem key={level.id} value={level.id} label={level.label} />
            ))}
          </ButtonGroup>
        </div>
        <InputField
          type="Select"
          label="Processing time"
          disabled
          value={time}
          options={time ? [{ id: time, label: time }] : []}
        />
      </FormRow>
      <InputField
        label="Description of documents to be translated"
        placeholder="Please be specific"
        value={service.description}
        onChange={(event) => onChange({ description: event.target.value })}
      />
    </div>
  )
}
