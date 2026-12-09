import CalendarEventCard from './CalendarEventCard'
import type { CalendarEventOccurrence } from '../../types/calendar'
import { getOccurrencesForDate } from '../../utils/calendarRecurrence'

type DayViewProps = {
  date: Date
  events: readonly CalendarEventOccurrence[]
  onAddEvent: (date: Date) => void
  onSelectEvent: (occurrence: CalendarEventOccurrence) => void
}

function DayView({ date, events, onAddEvent, onSelectEvent }: DayViewProps) {
  const dayEvents = getOccurrencesForDate(events, date)

  return (
    <section className="calendar-day-view">
      <div className="calendar-day-view-heading">
        <p>Termine am ausgewählten Tag</p>
        <button type="button" className="calendar-today-button" onClick={() => onAddEvent(date)}>
          + Termin für diesen Tag
        </button>
      </div>
      {dayEvents.length > 0 ? (
        <div className="calendar-day-view-events">
          {dayEvents.map((occurrence) => (
            <CalendarEventCard occurrence={occurrence} key={occurrence.id} onSelect={onSelectEvent} />
          ))}
        </div>
      ) : (
        <div className="calendar-empty-day">
          <span aria-hidden="true">☀</span>
          <strong>Ein freier Tag</strong>
          <p>Für diesen Tag sind noch keine Termine eingetragen.</p>
          <button type="button" className="calendar-add-button" onClick={() => onAddEvent(date)}>
            Termin erstellen
          </button>
        </div>
      )}
    </section>
  )
}

export default DayView
