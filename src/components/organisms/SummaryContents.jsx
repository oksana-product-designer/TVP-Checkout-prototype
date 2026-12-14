import { SummaryRow } from '../molecules/SummaryRow.jsx'
import { SummaryGroup } from './SummaryGroup.jsx'

function renderServiceLines(lines, openGroups, onToggle) {
  return lines.map((line) => (
    line.children?.length ? (
      <SummaryGroup
        key={line.id}
        level="2"
        label={line.label}
        price={line.price}
        open={Boolean(openGroups[line.id])}
        onToggle={() => onToggle(line.id)}
      >
        {line.children.map((child) => (
          <SummaryRow key={child.id} level="3" label={child.label} price={child.price} />
        ))}
      </SummaryGroup>
    ) : (
      <SummaryRow key={line.id} level="2" label={line.label} price={line.price} />
    )
  ))
}

export function SummaryContents({ summary, openGroups, onToggle }) {
  // With one Applicant their services are shown open; with several, each row starts collapsed.
  const singleApplicant = summary.filter((group) => group.kind === 'applicant').length === 1

  return summary.map((group, index) => {
    // Each Applicant after the first starts below a divider, so their blocks don't run together.
    const separated = group.kind === 'applicant' && summary[index - 1]?.kind === 'applicant'
      ? 'summary-applicant--separated'
      : ''

    if (group.children.length > 0) {
      const open = openGroups[group.id] ?? (group.kind === 'applicant' && singleApplicant)
      return (
        <SummaryGroup
          key={group.id}
          label={group.label}
          price={group.price}
          open={open}
          className={separated}
          onToggle={() => onToggle(group.id, !open)}
        >
          {renderServiceLines(group.children, openGroups, onToggle)}
        </SummaryGroup>
      )
    }

    const previous = summary[index - 1]?.kind
    const afterApplicants = group.kind === 'order' && previous === 'applicant'
    const startsSection = afterApplicants || (group.kind === 'discount' && previous !== 'discount')

    return (
      <SummaryRow
        key={group.id}
        level="1"
        label={group.label}
        price={group.price}
        className={[
          separated,
          afterApplicants ? 'summary-row--after-applicants' : '',
          startsSection && !afterApplicants ? 'summary-row--section-start' : '',
          group.kind === 'discount' ? 'summary-row--discount' : '',
        ].filter(Boolean).join(' ')}
      />
    )
  })
}
