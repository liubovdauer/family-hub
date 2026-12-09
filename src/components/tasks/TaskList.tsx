import { FAMILY_EVENT_COLOR, FAMILY_MEMBERS } from '../../data/familyMembers'
import type { FamilyTask } from '../../types/task'
import {
  formatTaskDueDate,
  getTaskPriorityLabel,
  isTaskOverdue,
} from '../../utils/taskUtils'

type TaskListProps = {
  title: string
  tasks: readonly FamilyTask[]
  emptyMessage: string
  onEdit: (task: FamilyTask) => void
  onDelete: (task: FamilyTask) => void
  onStatusChange: (task: FamilyTask, status: FamilyTask['status']) => void
}

function TaskList({
  title,
  tasks,
  emptyMessage,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskListProps) {
  return (
    <section className="tasks-panel" aria-label={title}>
      <div className="tasks-panel-heading">
        <div>
          <h3>{title}</h3>
          <span className="tasks-panel-count">{tasks.length}</span>
        </div>
      </div>
      {tasks.length > 0 ? (
        <ul className="family-task-list">
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task)
            const members = task.isFamilyTask
              ? []
              : FAMILY_MEMBERS.filter((member) => task.assigneeIds.includes(member.id))
            return (
              <li
                className={`family-task-row${task.status === 'completed' ? ' is-completed' : ''}`}
                key={task.id}
              >
                <input
                  className="family-task-checkbox"
                  type="checkbox"
                  checked={task.status === 'completed'}
                  onChange={() =>
                    onStatusChange(task, task.status === 'open' ? 'completed' : 'open')
                  }
                  aria-label={
                    task.status === 'open'
                      ? `Aufgabe erledigen: ${task.title}`
                      : `Aufgabe wieder öffnen: ${task.title}`
                  }
                />
                <div className="family-task-content">
                  <div className="family-task-title-row">
                    <strong>{task.title}</strong>
                    <span className={`task-priority priority-${task.priority}`}>
                      {getTaskPriorityLabel(task.priority)}
                    </span>
                  </div>
                  {task.description && <p className="family-task-description">{task.description}</p>}
                  <div className="family-task-meta">
                    {task.isFamilyTask ? (
                      <span className="task-member-tag">
                        <span
                          className="task-member-dot"
                          style={{ backgroundColor: FAMILY_EVENT_COLOR }}
                        />
                        Ganze Familie
                      </span>
                    ) : (
                      members.map((member) => (
                        <span className="task-member-tag" key={member.id}>
                          <span
                            className="task-member-dot"
                            style={{ backgroundColor: member.color }}
                          />
                          {member.name}
                        </span>
                      ))
                    )}
                    {task.dueDate ? (
                      <time
                        className={`task-due${overdue ? ' is-overdue' : ''}`}
                        dateTime={task.dueDate}
                      >
                        {overdue ? 'Überfällig · ' : 'Fällig · '}
                        {formatTaskDueDate(task.dueDate)}
                      </time>
                    ) : (
                      <span className="task-due">Ohne Fälligkeitsdatum</span>
                    )}
                  </div>
                </div>
                <div className="family-task-actions">
                  <button type="button" onClick={() => onEdit(task)}>
                    Bearbeiten
                  </button>
                  <button
                    type="button"
                    className="task-delete-action"
                    onClick={() => onDelete(task)}
                  >
                    Löschen
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="tasks-empty-state">{emptyMessage}</p>
      )}
    </section>
  )
}

export default TaskList
