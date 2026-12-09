import { useState } from 'react'

import TaskFormDialog from '../components/tasks/TaskFormDialog'
import TaskList from '../components/tasks/TaskList'
import TaskMemberFilter from '../components/tasks/TaskMemberFilter'
import '../components/tasks/Tasks.css'
import type { FamilyMemberId } from '../data/familyMembers'
import useTasks from '../hooks/useTasks'
import type { FamilyTask, FamilyTaskDraft } from '../types/task'
import { sortTasksByDueDate } from '../utils/taskUtils'

function TasksPage() {
  const { tasks, error, isLoading, canWrite, saveTask, setTaskStatus, deleteTask } = useTasks()
  const [selectedMemberIds, setSelectedMemberIds] = useState<FamilyMemberId[]>([])
  const [familyOnly, setFamilyOnly] = useState(false)
  const [dialogTask, setDialogTask] = useState<FamilyTask | null>(null)
  const [isCreatingTask, setIsCreatingTask] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    if (familyOnly) return task.isFamilyTask
    if (selectedMemberIds.length === 0) return true
    return task.isFamilyTask ||
      task.assigneeIds.some((memberId) => selectedMemberIds.includes(memberId))
  })
  const openTasks = sortTasksByDueDate(filteredTasks.filter((task) => task.status === 'open'))
  const completedTasks = sortTasksByDueDate(
    filteredTasks.filter((task) => task.status === 'completed'),
  )

  function toggleMember(memberId: FamilyMemberId) {
    setFamilyOnly(false)
    setSelectedMemberIds((selected) => (
      selected.includes(memberId)
        ? selected.filter((currentId) => currentId !== memberId)
        : [...selected, memberId]
    ))
  }

  function openCreateDialog() {
    setDialogTask(null)
    setIsCreatingTask(true)
  }

  function openEditDialog(task: FamilyTask) {
    setDialogTask(task)
    setIsCreatingTask(true)
  }

  function closeDialog() {
    setIsCreatingTask(false)
    setDialogTask(null)
  }

  function handleDelete(task: FamilyTask) {
    if (!window.confirm(`Möchtest du die Aufgabe „${task.title}“ wirklich löschen?`)) return
    deleteTask(task.id)
  }

  function handleStatusChange(task: FamilyTask, status: FamilyTask['status']) {
    setTaskStatus(task.id, status)
  }

  function handleSave(draft: FamilyTaskDraft): Promise<boolean> {
    return saveTask(draft, dialogTask?.id)
  }

  return (
    <div className="tasks-page">
      <div className="tasks-page-heading">
        <div>
          <span className="tasks-page-eyebrow">GEMEINSAM ORGANISIERT</span>
          <h2>Aufgaben</h2>
        </div>
        <p>Behaltet den Überblick darüber, was ansteht und wer mit anpackt.</p>
        <button
          type="button"
          className="task-create-button"
          onClick={openCreateDialog}
          disabled={!canWrite}
        >
          <span className="task-create-icon" aria-hidden="true">+</span>
          Aufgabe erstellen
        </button>
      </div>

      {error && <p className="task-page-error" role="alert">{error}</p>}

      {isLoading ? (
        <p className="family-data-loading" role="status">Aufgaben werden geladen …</p>
      ) : (
        <>
          <TaskMemberFilter
            selectedMemberIds={selectedMemberIds}
            familyOnly={familyOnly}
            onToggleMember={toggleMember}
            onShowFamilyOnly={() => {
              setSelectedMemberIds([])
              setFamilyOnly(true)
            }}
            onShowAll={() => {
              setSelectedMemberIds([])
              setFamilyOnly(false)
            }}
          />

          <div className="tasks-lists">
            <TaskList
              title="Offene Aufgaben"
              tasks={openTasks}
              emptyMessage="Keine offenen Aufgaben – alles erledigt!"
              onEdit={openEditDialog}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
            <TaskList
              title="Erledigte Aufgaben"
              tasks={completedTasks}
              emptyMessage="Erledigte Aufgaben erscheinen hier."
              onEdit={openEditDialog}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          </div>
        </>
      )}

      {isCreatingTask && (
        <TaskFormDialog
          task={dialogTask}
          storageError={error}
          onClose={closeDialog}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default TasksPage
