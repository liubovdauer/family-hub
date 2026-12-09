import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  CALENDAR_CATEGORIES,
  FAMILY_EVENT_COLOR,
  FAMILY_MEMBERS,
} from '../../data/familyMembers'
import type { FamilyMemberId } from '../../data/familyMembers'
import type {
  CalendarCategory,
  CalendarEvent,
  CalendarEventDraft,
  RecurrenceFrequency,
} from '../../types/calendar'
import {
  getDateInputValue,
  getLocalDateKey,
  getLocalDateTimeFromInputs,
  getTimeInputValue,
} from '../../utils/calendarDateUtils'

type CalendarEventDialogProps = {
  event: CalendarEvent | null
  initialDate?: Date
  storageError: string | null
  allowRecurrence?: boolean
  onClose: () => void
  onSave: (draft: CalendarEventDraft) => Promise<boolean>
  onRequestDelete: () => void
}

function CalendarEventDialog({
  event,
  initialDate,
  storageError,
  allowRecurrence = true,
  onClose,
  onSave,
  onRequestDelete,
}: CalendarEventDialogProps) {
  const [title, setTitle] = useState(event?.title ?? '')
  const [date, setDate] = useState(
    event ? getDateInputValue(event.startsAt) : getLocalDateKey(initialDate ?? new Date()),
  )
  const [startTime, setStartTime] = useState(
    event ? getTimeInputValue(event.startsAt) : '12:00',
  )
  const [endTime, setEndTime] = useState(
    event?.endsAt ? getTimeInputValue(event.endsAt) : '',
  )
  const [description, setDescription] = useState(event?.description ?? '')
  const [category, setCategory] = useState<CalendarCategory>(event?.category ?? 'family')
  const [memberIds, setMemberIds] = useState<FamilyMemberId[]>(event?.memberIds ?? [])
  const [isFamilyEvent, setIsFamilyEvent] = useState(event?.isFamilyEvent ?? false)
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<
    RecurrenceFrequency | 'none'
  >(event?.recurrence?.frequency ?? 'none')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  function toggleMember(memberId: FamilyMemberId, selected: boolean) {
    setIsFamilyEvent(false)
    setMemberIds((current) =>
      selected
        ? [...current, memberId]
        : current.filter((currentId) => currentId !== memberId),
    )
  }

  async function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    setFormError(null)

    if (!title.trim()) {
      setFormError('Bitte gib dem Termin einen Titel.')
      return
    }

    let startsAt: string
    let endsAt: string | undefined
    try {
      startsAt = getLocalDateTimeFromInputs(date, startTime)
      endsAt = endTime ? getLocalDateTimeFromInputs(date, endTime) : undefined
    } catch (error) {
      if (error instanceof RangeError) {
        setFormError(error.message)
        return
      }
      throw error
    }

    if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
      setFormError('Die Endzeit muss nach der Startzeit liegen.')
      return
    }

    setIsSaving(true)
    try {
      const saved = await onSave({
        title: title.trim(),
        startsAt,
        ...(endsAt ? { endsAt } : {}),
        description: description.trim(),
        category,
        memberIds: isFamilyEvent ? [] : memberIds,
        isFamilyEvent,
        recurrence: recurrenceFrequency === 'none'
          ? null
          : { frequency: recurrenceFrequency },
      })

      if (saved) onClose()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Der Termin konnte nicht gespeichert werden.')
    } finally {
      setIsSaving(false)
    }
  }

  function handleDelete() {
    if (event) onRequestDelete()
  }

  return (
    <div className="calendar-dialog-backdrop">
      <section
        className="calendar-event-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-dialog-title"
      >
        <div className="calendar-dialog-heading">
          <div>
            <span className="calendar-dialog-eyebrow">
              {event ? 'Termin verwalten' : 'Familienplanung'}
            </span>
            <h2 id="calendar-dialog-title">
              {event ? 'Termin bearbeiten' : 'Neuen Termin erstellen'}
            </h2>
          </div>
          <button
            type="button"
            className="calendar-dialog-close"
            onClick={onClose}
            aria-label="Dialog schließen"
          >
            ×
          </button>
        </div>

        <form className="calendar-event-form" onSubmit={handleSubmit}>
          <label className="calendar-form-field">
            <span>Titel</span>
            <input
              autoFocus
              maxLength={100}
              required
              value={title}
              onChange={(changeEvent) => setTitle(changeEvent.target.value)}
              placeholder="z. B. Fußballtraining"
            />
          </label>

          <div className="calendar-form-row">
            <label className="calendar-form-field">
              <span>Datum</span>
              <input
                type="date"
                required
                value={date}
                onChange={(changeEvent) => setDate(changeEvent.target.value)}
              />
            </label>
            <label className="calendar-form-field">
              <span>Kategorie</span>
              <select
                value={category}
                onChange={(changeEvent) => {
                  const selectedCategory = CALENDAR_CATEGORIES.find(
                    (item) => item.id === changeEvent.target.value,
                  )
                  if (selectedCategory) setCategory(selectedCategory.id)
                }}
              >
                {CALENDAR_CATEGORIES.map((item) => (
                  <option value={item.id} key={item.id}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="calendar-form-row">
            <label className="calendar-form-field">
              <span>Beginn</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                required
                value={startTime}
                onChange={(changeEvent) => setStartTime(changeEvent.target.value)}
                placeholder="HH:mm"
                aria-describedby="calendar-time-format"
              />
            </label>
            <label className="calendar-form-field">
              <span>Ende <span className="optional-label">(optional)</span></span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                value={endTime}
                onChange={(changeEvent) => setEndTime(changeEvent.target.value)}
                placeholder="HH:mm"
                aria-describedby="calendar-time-format"
              />
            </label>
          </div>
          <span className="calendar-form-hint" id="calendar-time-format">
            Uhrzeiten bitte im 24-Stunden-Format eingeben, z. B. 08:30.
          </span>

          <fieldset className="calendar-member-fieldset">
            <legend>Wer ist dabei?</legend>
            <label className="calendar-check-option">
              <input
                type="checkbox"
                checked={isFamilyEvent}
                onChange={(changeEvent) => {
                  setIsFamilyEvent(changeEvent.target.checked)
                  if (changeEvent.target.checked) setMemberIds([])
                }}
              />
              <span className="member-color-dot" style={{ backgroundColor: FAMILY_EVENT_COLOR }} />
              Gemeinsamer Familientermin
            </label>
            <div className="calendar-member-options">
              {FAMILY_MEMBERS.map((member) => (
                <label className="calendar-check-option" key={member.id}>
                  <input
                    type="checkbox"
                    checked={memberIds.includes(member.id)}
                    disabled={isFamilyEvent}
                    onChange={(changeEvent) => toggleMember(member.id, changeEvent.target.checked)}
                  />
                  <span className="member-color-dot" style={{ backgroundColor: member.color }} />
                  {member.name}
                </label>
              ))}
            </div>
            {!isFamilyEvent && memberIds.length === 0 && (
              <span className="calendar-form-hint">Ohne Auswahl bleibt der Termin keiner Person zugeordnet.</span>
            )}
          </fieldset>

          <label className="calendar-form-field">
            <span>Beschreibung <span className="optional-label">(optional)</span></span>
            <textarea
              maxLength={500}
              rows={3}
              value={description}
              onChange={(changeEvent) => setDescription(changeEvent.target.value)}
              placeholder="Weitere Informationen zum Termin"
            />
          </label>

          {allowRecurrence && (
            <label className="calendar-form-field">
              <span>Wiederholung</span>
              <select
                value={recurrenceFrequency}
                onChange={(changeEvent) => {
                  const value = changeEvent.target.value
                  if (
                    value === 'none' ||
                    value === 'weekly' ||
                    value === 'biweekly' ||
                    value === 'monthly'
                  ) {
                    setRecurrenceFrequency(value)
                  }
                }}
              >
                <option value="none">Keine Wiederholung</option>
                <option value="weekly">Wöchentlich</option>
                <option value="biweekly">Alle zwei Wochen</option>
                <option value="monthly">Monatlich</option>
              </select>
              {recurrenceFrequency === 'monthly' && (
                <span className="calendar-form-hint">
                  Fehlt der Tag in einem Monat, findet der Termin am letzten Monatstag statt.
                </span>
              )}
            </label>
          )}

          {formError && <p className="calendar-form-error" role="alert">{formError}</p>}
          {storageError && <p className="calendar-form-error" role="alert">{storageError}</p>}

          <div className="calendar-dialog-actions">
            {event && (
              <button type="button" className="calendar-delete-button" onClick={handleDelete} disabled={isSaving}>
                Löschen
              </button>
            )}
            <div className="calendar-dialog-actions-end">
              <button type="button" className="calendar-cancel-button" onClick={onClose} disabled={isSaving}>
                Abbrechen
              </button>
              <button type="submit" className="calendar-add-button" disabled={isSaving}>
                Speichern
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CalendarEventDialog
