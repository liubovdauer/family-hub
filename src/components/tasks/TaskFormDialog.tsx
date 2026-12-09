import { useState } from 'react'
import type { FormEvent } from 'react'

import { FAMILY_EVENT_COLOR, FAMILY_MEMBERS } from '../../data/familyMembers'
import type { FamilyMemberId } from '../../data/familyMembers'
import type { FamilyTask, FamilyTaskDraft, TaskPriority } from '../../types/task'

type TaskFormDialogProps = {
  task: FamilyTask | null
  storageError: string | null
  onClose: () => void
  onSave: (draft: FamilyTaskDraft) => Promise<boolean>
}

function TaskFormDialog({
  task,
  storageError,
  onClose,
  onSave,
}: TaskFormDialogProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'normal')
  const [assigneeIds, setAssigneeIds] = useState<FamilyMemberId[]>(task?.assigneeIds ?? [])
  const [isFamilyTask, setIsFamilyTask] = useState(task?.isFamilyTask ?? false)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  function toggleAssignee(memberId: FamilyMemberId, selected: boolean) {
    setIsFamilyTask(false)
    setAssigneeIds((currentIds) =>
      selected
        ? [...currentIds, memberId]
        : currentIds.filter((currentId) => currentId !== memberId),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!title.trim()) {
      setFormError('Bitte gib der Aufgabe einen Titel.')
      return
    }

    if (!isFamilyTask && assigneeIds.length === 0) {
      setFormError('Bitte wähle mindestens eine Person oder eine gemeinsame Familienaufgabe.')
      return
    }

    setIsSaving(true)
    try {
      const saved = await onSave({
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
        priority,
        status: task?.status ?? 'open',
        assigneeIds: isFamilyTask ? [] : assigneeIds,
        isFamilyTask,
      })

      if (saved) onClose()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Die Aufgabe konnte nicht gespeichert werden.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="task-dialog-backdrop">
      <section
        className="task-form-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
      >
        <div className="task-dialog-heading">
          <div>
            <span className="task-dialog-eyebrow">FAMILIENALLTAG</span>
            <h2 id="task-dialog-title">{task ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}</h2>
          </div>
          <button
            type="button"
            className="task-dialog-close"
            onClick={onClose}
            aria-label="Dialog schließen"
          >
            ×
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <label className="task-form-field">
            <span>Titel</span>
            <input
              autoFocus
              required
              maxLength={120}
              value={title}
              onChange={(changeEvent) => setTitle(changeEvent.target.value)}
              placeholder="z. B. Schultasche vorbereiten"
            />
          </label>

          <label className="task-form-field">
            <span>Beschreibung <span className="task-optional-label">(optional)</span></span>
            <textarea
              rows={3}
              maxLength={600}
              value={description}
              onChange={(changeEvent) => setDescription(changeEvent.target.value)}
              placeholder="Weitere Informationen zur Aufgabe"
            />
          </label>

          <div className="task-form-row">
            <label className="task-form-field">
              <span>Fälligkeitsdatum <span className="task-optional-label">(optional)</span></span>
              <input
                type="date"
                value={dueDate}
                onChange={(changeEvent) => setDueDate(changeEvent.target.value)}
              />
            </label>
            <label className="task-form-field">
              <span>Priorität</span>
              <select
                value={priority}
                onChange={(changeEvent) => {
                  const value = changeEvent.target.value
                  if (value === 'low' || value === 'normal' || value === 'high') {
                    setPriority(value)
                  }
                }}
              >
                <option value="low">Niedrig</option>
                <option value="normal">Normal</option>
                <option value="high">Hoch</option>
              </select>
            </label>
          </div>

          <fieldset className="task-assignee-fieldset">
            <legend>Zuständigkeit</legend>
            <label className="task-assignee-option">
              <input
                type="checkbox"
                checked={isFamilyTask}
                onChange={(changeEvent) => {
                  setIsFamilyTask(changeEvent.target.checked)
                  if (changeEvent.target.checked) setAssigneeIds([])
                }}
              />
              <span className="task-member-dot" style={{ backgroundColor: FAMILY_EVENT_COLOR }} />
              Gemeinsame Familienaufgabe
            </label>
            <div className="task-assignee-options">
              {FAMILY_MEMBERS.map((member) => (
                <label className="task-assignee-option" key={member.id}>
                  <input
                    type="checkbox"
                    checked={assigneeIds.includes(member.id)}
                    disabled={isFamilyTask}
                    onChange={(changeEvent) =>
                      toggleAssignee(member.id, changeEvent.target.checked)
                    }
                  />
                  <span className="task-member-dot" style={{ backgroundColor: member.color }} />
                  {member.name}
                </label>
              ))}
            </div>
            {!isFamilyTask && assigneeIds.length === 0 && (
              <span className="task-form-hint">
                Wähle mindestens eine Person oder markiere die Aufgabe als gemeinsam.
              </span>
            )}
          </fieldset>

          {formError && <p className="task-form-error" role="alert">{formError}</p>}
          {storageError && <p className="task-form-error" role="alert">{storageError}</p>}

          <div className="task-dialog-actions">
            <button type="button" className="task-cancel-button" onClick={onClose} disabled={isSaving}>
              Abbrechen
            </button>
            <button type="submit" className="task-save-button" disabled={isSaving}>
              Speichern
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TaskFormDialog
