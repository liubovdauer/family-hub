import { useState } from 'react'

import CalendarEventDialog from '../components/calendar/CalendarEventDialog'
import '../components/calendar/Calendar.css'
import CalendarToolbar from '../components/calendar/CalendarToolbar'
import DayView from '../components/calendar/DayView'
import FamilyMemberFilter from '../components/calendar/FamilyMemberFilter'
import MonthView from '../components/calendar/MonthView'
import RecurringActionDialog from '../components/calendar/RecurringActionDialog'
import WeekView from '../components/calendar/WeekView'
import type { FamilyMemberId } from '../data/familyMembers'
import useCalendarEvents from '../hooks/useCalendarEvents'
import type {
  CalendarEvent,
  CalendarEventDraft,
  CalendarEventOccurrence,
  CalendarViewMode,
} from '../types/calendar'
import { getLocalDateKey, formatCalendarRange, getMonthGridDates, getWeekDates, moveCalendarDate } from '../utils/calendarDateUtils'
import { getOccurrencesForRange } from '../utils/calendarRecurrence'

type ScopePrompt = {
  occurrence: CalendarEventOccurrence
  action: 'edit' | 'delete'
}

type EditingContext = {
  occurrence: CalendarEventOccurrence
  scope: 'occurrence' | 'series'
} | null

function FamilyCalendarPage() {
  const {
    events,
    exceptions,
    error,
    isLoading,
    canWrite,
    saveEvent,
    saveOccurrenceOverride,
    deleteOccurrence,
    deleteEvent,
  } = useCalendarEvents()
  const [view, setView] = useState<CalendarViewMode>('month')
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedMemberIds, setSelectedMemberIds] = useState<FamilyMemberId[]>([])
  const [dialogEvent, setDialogEvent] = useState<CalendarEvent | null>(null)
  const [dialogInitialDate, setDialogInitialDate] = useState<Date | undefined>()
  const [editingContext, setEditingContext] = useState<EditingContext>(null)
  const [scopePrompt, setScopePrompt] = useState<ScopePrompt | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const visibleDates =
    view === 'month'
      ? getMonthGridDates(currentDate)
      : view === 'week'
        ? getWeekDates(currentDate)
        : [currentDate]
  const occurrences = getOccurrencesForRange(
    events,
    exceptions,
    visibleDates[0],
    visibleDates[visibleDates.length - 1],
  )
  const visibleOccurrences = occurrences.filter((occurrence) => (
    selectedMemberIds.length === 0 ||
    occurrence.event.isFamilyEvent ||
    occurrence.event.memberIds.length === 0 ||
    occurrence.event.memberIds.some((memberId) => selectedMemberIds.includes(memberId))
  ))

  function openCreateDialog(date = currentDate) {
    setDialogEvent(null)
    setEditingContext(null)
    setDialogInitialDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()))
  }

  function closeDialog() {
    setDialogEvent(null)
    setDialogInitialDate(undefined)
    setEditingContext(null)
  }

  function openEditDialog(occurrence: CalendarEventOccurrence) {
    setActionError(null)
    if (occurrence.seriesId) {
      setScopePrompt({ occurrence, action: 'edit' })
      return
    }

    setDialogEvent(occurrence.event)
    setEditingContext(null)
    setDialogInitialDate(undefined)
  }

  function handleScopeChoice(scope: 'occurrence' | 'series') {
    if (!scopePrompt) return
    const prompt = scopePrompt
    setScopePrompt(null)

    if (prompt.action === 'delete') {
      if (!prompt.occurrence.seriesId) return
      if (scope === 'occurrence') {
        deleteOccurrence(prompt.occurrence.seriesId, prompt.occurrence.originalDateKey)
      } else if (
        window.confirm(`Möchtest du die gesamte Serie „${prompt.occurrence.event.title}“ löschen?`)
      ) {
        deleteEvent(prompt.occurrence.seriesId)
      }
      return
    }

    if (scope === 'occurrence') {
      setEditingContext({ occurrence: prompt.occurrence, scope })
      setDialogEvent({ ...prompt.occurrence.event, recurrence: null })
      setDialogInitialDate(undefined)
      return
    }

    const seriesId = prompt.occurrence.seriesId
    const series = events.find((event) => event.id === seriesId)
    if (!series) {
      setActionError('Die Terminserie zu diesem Vorkommen wurde nicht gefunden.')
      return
    }

    setEditingContext({ occurrence: prompt.occurrence, scope })
    setDialogEvent(series)
    setDialogInitialDate(undefined)
  }

  function handleSave(draft: CalendarEventDraft): Promise<boolean> {
    if (editingContext?.scope === 'occurrence' && editingContext.occurrence.seriesId) {
      return saveOccurrenceOverride(
        editingContext.occurrence.seriesId,
        editingContext.occurrence.originalDateKey,
        { ...draft, recurrence: null },
      )
    }

    return saveEvent(draft, dialogEvent?.id)
  }

  function handleDeleteRequest() {
    if (!dialogEvent) return
    if (editingContext?.scope === 'occurrence' && editingContext.occurrence.seriesId) {
      const occurrence = editingContext.occurrence
      closeDialog()
      setScopePrompt({ occurrence, action: 'delete' })
      return
    }

    const label = editingContext?.scope === 'series' ? 'die gesamte Serie' : 'diesen Termin'
    if (window.confirm(`Möchtest du ${label} „${dialogEvent.title}“ wirklich löschen?`)) {
      deleteEvent(dialogEvent.id)
      closeDialog()
    }
  }

  function toggleMember(memberId: FamilyMemberId) {
    setSelectedMemberIds((selected) => (
      selected.includes(memberId)
        ? selected.filter((currentId) => currentId !== memberId)
        : [...selected, memberId]
    ))
  }

  const pageError = actionError ?? error

  return (
    <div className="calendar-page">
      <div className="calendar-page-heading">
        <div>
          <span className="calendar-page-eyebrow">EURE FAMILIENZEIT</span>
          <h2>Familienkalender</h2>
        </div>
        <p>Alle Termine eurer Familie an einem Ort.</p>
      </div>

      {pageError && <p className="calendar-storage-error" role="alert">{pageError}</p>}

      {isLoading ? (
        <p className="family-data-loading" role="status">Kalenderdaten werden geladen …</p>
      ) : (
        <section className="calendar-surface" aria-label="Familienkalender">
          <CalendarToolbar
            view={view}
            rangeLabel={formatCalendarRange(currentDate, view)}
            canWrite={canWrite}
            onViewChange={setView}
            onPrevious={() => setCurrentDate((date) => moveCalendarDate(date, view, -1))}
            onNext={() => setCurrentDate((date) => moveCalendarDate(date, view, 1))}
            onToday={() => setCurrentDate(new Date())}
            onAddEvent={() => openCreateDialog()}
          />
          <FamilyMemberFilter
            selectedMemberIds={selectedMemberIds}
            onToggle={toggleMember}
            onShowAll={() => setSelectedMemberIds([])}
          />

          {view === 'month' && (
            <MonthView
              date={currentDate}
              events={visibleOccurrences}
              onAddEvent={openCreateDialog}
              onSelectEvent={openEditDialog}
            />
          )}
          {view === 'week' && (
            <WeekView
              date={currentDate}
              events={visibleOccurrences}
              onAddEvent={openCreateDialog}
              onSelectEvent={openEditDialog}
            />
          )}
          {view === 'day' && (
            <DayView
              date={currentDate}
              events={visibleOccurrences.filter(
                (occurrence) =>
                  getLocalDateKey(new Date(occurrence.event.startsAt)) ===
                  getLocalDateKey(currentDate),
              )}
              onAddEvent={openCreateDialog}
              onSelectEvent={openEditDialog}
            />
          )}
        </section>
      )}

      {(dialogEvent !== null || dialogInitialDate !== undefined) && (
        <CalendarEventDialog
          event={dialogEvent}
          initialDate={dialogInitialDate}
          storageError={error}
          allowRecurrence={editingContext?.scope !== 'occurrence'}
          onClose={closeDialog}
          onSave={handleSave}
          onRequestDelete={handleDeleteRequest}
        />
      )}

      {scopePrompt && (
        <RecurringActionDialog
          action={scopePrompt.action}
          eventTitle={scopePrompt.occurrence.event.title}
          onChoose={handleScopeChoice}
          onClose={() => setScopePrompt(null)}
        />
      )}
    </div>
  )
}

export default FamilyCalendarPage
