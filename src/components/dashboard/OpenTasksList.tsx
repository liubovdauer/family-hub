import { FAMILY_EVENT_COLOR, FAMILY_MEMBERS } from '../../data/familyMembers'
import type { FamilyTask } from '../../types/task'
import {
  formatTaskDueDate,
  getTaskPriorityLabel,
  isTaskOverdue,
} from '../../utils/taskUtils'

type OpenTasksListProps = {
  tasks: readonly FamilyTask[]
  totalOpenCount: number
  emptyMessage: string
}

function OpenTasksList({ tasks, totalOpenCount, emptyMessage }: OpenTasksListProps) {
  return (
    <section className="dashboard-panel" aria-label="Offene Aufgaben">
      <div className="panel-heading">
        <h3>Offene Aufgaben</h3>
        <span className="panel-count">{totalOpenCount}</span>
      </div>
      {tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <li className="task-item" key={task.id}>
              <span className="task-checkbox" aria-hidden="true" />
              <span className="task-details">
                <strong>{task.title}</strong>
                <span className="dashboard-task-assignees">
                  {task.isFamilyTask ? (
                    <>
                      <span
                        className="dashboard-task-member-dot"
                        style={{ backgroundColor: FAMILY_EVENT_COLOR }}
                      />
                      Ganze Familie
                    </>
                  ) : (
                    task.assigneeIds.map((memberId) => {
                      const member = FAMILY_MEMBERS.find((item) => item.id === memberId)
                      if (!member) return null
                      return (
                        <span className="dashboard-task-member" key={member.id}>
                          <span
                            className="dashboard-task-member-dot"
                            style={{ backgroundColor: member.color }}
                          />
                          {member.name}
                        </span>
                      )
                    })
                  )}
                  <span className={`dashboard-task-priority priority-${task.priority}`}>
                    {getTaskPriorityLabel(task.priority)}
                  </span>
                </span>
              </span>
              {task.dueDate ? (
                <time
                  className={`task-due-date${isTaskOverdue(task) ? ' is-overdue' : ''}`}
                  dateTime={task.dueDate}
                >
                  {formatTaskDueDate(task.dueDate)}
                </time>
              ) : (
                <span className="task-due-date">Ohne Datum</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">{emptyMessage}</p>
      )}
    </section>
  )
}

export default OpenTasksList
