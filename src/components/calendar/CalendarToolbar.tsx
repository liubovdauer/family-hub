import type { CalendarViewMode } from '../../types/calendar'

type CalendarToolbarProps = {
  view: CalendarViewMode
  rangeLabel: string
  canWrite: boolean
  onViewChange: (view: CalendarViewMode) => void
  onPrevious: () => void
  onNext: () => void
  onToday: () => void
  onAddEvent: () => void
}

const views: { id: CalendarViewMode; label: string }[] = [
  { id: 'month', label: 'Monat' },
  { id: 'week', label: 'Woche' },
  { id: 'day', label: 'Tag' },
]

function CalendarToolbar({
  view,
  rangeLabel,
  canWrite,
  onViewChange,
  onPrevious,
  onNext,
  onToday,
  onAddEvent,
}: CalendarToolbarProps) {
  return (
    <div className="calendar-toolbar">
      <div className="calendar-date-controls">
        <div className="calendar-step-controls">
          <button type="button" className="calendar-icon-button" onClick={onPrevious} aria-label="Zurück">
            ‹
          </button>
          <button type="button" className="calendar-icon-button" onClick={onNext} aria-label="Weiter">
            ›
          </button>
          <button type="button" className="calendar-today-button" onClick={onToday}>
            Heute
          </button>
        </div>
        <h2 className="calendar-range-label">{rangeLabel}</h2>
      </div>

      <div className="calendar-actions">
        <div className="calendar-view-switch" role="group" aria-label="Kalenderansicht">
          {views.map((item) => (
            <button
              type="button"
              aria-pressed={view === item.id}
              className={view === item.id ? 'is-selected' : ''}
              key={item.id}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="calendar-add-button"
          onClick={onAddEvent}
          disabled={!canWrite}
        >
          <span aria-hidden="true">+</span>
          <span>Termin erstellen</span>
        </button>
      </div>
    </div>
  )
}

export default CalendarToolbar
