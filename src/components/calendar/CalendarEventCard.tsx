import { CALENDAR_CATEGORIES, getCalendarEventColors, getEventParticipantLabel } from '../../data/familyMembers'
import type { CalendarEventOccurrence } from '../../types/calendar'
import { formatTime } from '../../utils/calendarDateUtils'

type CalendarEventCardProps = {
  occurrence: CalendarEventOccurrence
  compact?: boolean
  onSelect: (occurrence: CalendarEventOccurrence) => void
}

const categorySymbols = {
  family: '⌂',
  school: '▤',
  work: '▣',
  health: '+',
  leisure: '✦',
  sport: '⚽',
  other: '•',
} as const

function CalendarEventCard({ occurrence, compact = false, onSelect }: CalendarEventCardProps) {
  const { event } = occurrence
  const colors = getCalendarEventColors(event.memberIds, event.isFamilyEvent)
  const categoryLabel = CALENDAR_CATEGORIES.find(
    (category) => category.id === event.category,
  )?.label

  return (
    <button
      type="button"
      className={`calendar-event-card${compact ? ' is-compact' : ''}`}
      style={{ borderLeftColor: colors[0] }}
      onClick={() => onSelect(occurrence)}
      aria-label={`Termin bearbeiten: ${event.title}. ${getEventParticipantLabel(event.memberIds, event.isFamilyEvent)}. Kategorie: ${categoryLabel ?? 'Sonstiges'}`}
    >
      <span className="calendar-event-card-top">
        <span className="calendar-event-colors" aria-hidden="true">
          {colors.map((color, index) => (
            <span
              className="calendar-event-color-dot"
              style={{ backgroundColor: color }}
              key={`${color}-${index}`}
            />
          ))}
        </span>
        {occurrence.seriesId && (
          <span className="calendar-recurring-mark" aria-label="Wiederkehrender Termin">↻</span>
        )}
      </span>
      <strong>{event.title}</strong>
      <span className="calendar-event-time">
        {formatTime(event.startsAt)}
        {event.endsAt ? ` – ${formatTime(event.endsAt)}` : ''}
      </span>
      {categoryLabel && (
        <span className="calendar-event-category">
          <span className="calendar-category-full">{categoryLabel}</span>
          <span className="calendar-category-symbol" aria-hidden="true">
            {categorySymbols[event.category]}
          </span>
        </span>
      )}
    </button>
  )
}

export default CalendarEventCard
