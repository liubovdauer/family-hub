import CalendarEventCard from './CalendarEventCard'
import type { CalendarEventOccurrence } from '../../types/calendar'
import { getLocalDateKey, getMonthGridDates, formatWeekday } from '../../utils/calendarDateUtils'
import { getOccurrencesForDate } from '../../utils/calendarRecurrence'

type MonthViewProps = {
  date: Date
  events: readonly CalendarEventOccurrence[]
  onAddEvent: (date: Date) => void
  onSelectEvent: (occurrence: CalendarEventOccurrence) => void
}

const weekdayHeaders = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']

function MonthView({ date, events, onAddEvent, onSelectEvent }: MonthViewProps) {
  const todayKey = getLocalDateKey(new Date())

  return (
    <div className="calendar-month-view">
      <div className="calendar-weekday-header" aria-hidden="true">
        {weekdayHeaders.map((weekday, index) => (
          <span key={weekday} title={weekday}>
            <span className="weekday-long">{weekday}</span>
            <span className="weekday-short">{formatWeekday(new Date(2024, 0, index + 1))}</span>
          </span>
        ))}
      </div>
      <div className="calendar-month-grid">
        {getMonthGridDates(date).map((day) => {
          const dateKey = getLocalDateKey(day)
          const isCurrentMonth = day.getMonth() === date.getMonth()
          return (
            <div
              className={[
                'calendar-month-day',
                isCurrentMonth ? '' : 'is-outside-month',
                dateKey === todayKey ? 'is-today' : '',
              ].filter(Boolean).join(' ')}
              key={dateKey}
            >
              <button
                type="button"
                className="calendar-day-number"
                onClick={() => onAddEvent(day)}
                aria-label={`Termin am ${day.toLocaleDateString('de-DE')} erstellen`}
              >
                {day.getDate()}
              </button>
              <div className="calendar-day-events">
                {getOccurrencesForDate(events, day).map((occurrence) => (
                  <CalendarEventCard
                    compact
                    occurrence={occurrence}
                    key={occurrence.id}
                    onSelect={onSelectEvent}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MonthView
