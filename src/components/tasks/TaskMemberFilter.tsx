import { FAMILY_EVENT_COLOR, FAMILY_MEMBERS } from '../../data/familyMembers'
import type { FamilyMemberId } from '../../data/familyMembers'

type TaskMemberFilterProps = {
  selectedMemberIds: readonly FamilyMemberId[]
  familyOnly: boolean
  onToggleMember: (memberId: FamilyMemberId) => void
  onShowFamilyOnly: () => void
  onShowAll: () => void
}

function TaskMemberFilter({
  selectedMemberIds,
  familyOnly,
  onToggleMember,
  onShowFamilyOnly,
  onShowAll,
}: TaskMemberFilterProps) {
  const isShowingAll = !familyOnly && selectedMemberIds.length === 0

  return (
    <div className="task-filters" role="group" aria-label="Aufgaben nach Zuständigkeit filtern">
      <span className="task-filter-label">Anzeigen:</span>
      <button
        type="button"
        className={`task-filter-button${isShowingAll ? ' is-selected' : ''}`}
        aria-pressed={isShowingAll}
        onClick={onShowAll}
      >
        Alle
      </button>
      <button
        type="button"
        className={`task-filter-button${familyOnly ? ' is-selected' : ''}`}
        aria-pressed={familyOnly}
        onClick={onShowFamilyOnly}
      >
        <span className="task-member-dot" style={{ backgroundColor: FAMILY_EVENT_COLOR }} />
        Familie
      </button>
      {FAMILY_MEMBERS.map((member) => {
        const selected = selectedMemberIds.includes(member.id)
        return (
          <button
            type="button"
            className={`task-filter-button${selected ? ' is-selected' : ''}`}
            aria-pressed={selected}
            onClick={() => onToggleMember(member.id)}
            key={member.id}
          >
            <span className="task-member-dot" style={{ backgroundColor: member.color }} />
            {member.name}
          </button>
        )
      })}
    </div>
  )
}

export default TaskMemberFilter
