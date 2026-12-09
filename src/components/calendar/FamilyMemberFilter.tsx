import { FAMILY_MEMBERS } from '../../data/familyMembers'
import type { FamilyMemberId } from '../../data/familyMembers'

type FamilyMemberFilterProps = {
  selectedMemberIds: readonly FamilyMemberId[]
  onToggle: (memberId: FamilyMemberId) => void
  onShowAll: () => void
}

function FamilyMemberFilter({
  selectedMemberIds,
  onToggle,
  onShowAll,
}: FamilyMemberFilterProps) {
  const isShowingAll = selectedMemberIds.length === 0

  return (
    <div className="calendar-filters" aria-label="Nach Familienmitglied filtern">
      <span className="calendar-filter-label">Anzeigen:</span>
      <button
        type="button"
        className={`member-filter-button${isShowingAll ? ' is-selected' : ''}`}
        aria-pressed={isShowingAll}
        onClick={onShowAll}
      >
        Alle
      </button>
      {FAMILY_MEMBERS.map((member) => {
        const selected = selectedMemberIds.includes(member.id)
        return (
          <button
            type="button"
            className={`member-filter-button${selected ? ' is-selected' : ''}`}
            aria-pressed={selected}
            key={member.id}
            onClick={() => onToggle(member.id)}
          >
            <span className="member-color-dot" style={{ backgroundColor: member.color }} />
            {member.name}
          </button>
        )
      })}
    </div>
  )
}

export default FamilyMemberFilter
