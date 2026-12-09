import CalendarEventCard from './CalendarEventCard'
import type { CalendarEventOccurrence } from '../../types/calendar'
import { formatShortDate, getLocalDateKey, getWeekDates } from '../../utils/calendarDateUtils'
import { getOccurrencesForDate } from '../../utils/calendarRecurrence'

type WeekViewProps = {
  date: Date
  events: readonly CalendarEventOccurrence[]
  onAddEvent: (date: Date) => void
  onSelectEvent: (occurrence: CalendarEventOccurrence) => void
}

function WeekView({ date, events, onAddEvent, onSelectEvent }: WeekViewProps) {
  const todayKey = getLocalDateKey(new Date())

  return (
    <div className="calendar-horizontal-scroll">
      <div className="calendar-week-grid">
        {getWeekDates(date).map((day) => {
          const dateKey = getLocalDateKey(day)
          return (
            <section
              className={`calendar-week-day${dateKey === todayKey ? ' is-today' : ''}`}
              key={dateKey}
            >
              <button
                type="button"
                className="calendar-week-day-heading"
                onClick={() => onAddEvent(day)}
              >
                <strong>{formatShortDate(day)}</strong>
              </button>
              <div className="calendar-week-day-events">
                {getOccurrencesForDate(events, day).map((occurrence) => (
                  <CalendarEventCard
                    occurrence={occurrence}
                    key={occurrence.id}
                    onSelect={onSelectEvent}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default WeekView
