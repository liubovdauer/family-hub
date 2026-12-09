import {
  getCalendarEventColors,
  getEventParticipantLabel,
} from '../../data/familyMembers'
import type { CalendarEvent } from '../../types/calendar'
import { formatTime } from '../../utils/calendarDateUtils'

type ActivityListProps = {
  title: string
  events: readonly CalendarEvent[]
  emptyMessage: string
  showDate?: boolean
}

function formatDate(dateTime: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(dateTime))
}

function ActivityList({ title, events, emptyMessage, showDate = false }: ActivityListProps) {
  return (
    <section className="dashboard-panel" aria-label={title}>
      <div className="panel-heading">
        <h3>{title}</h3>
        <span className="panel-count">{events.length}</span>
      </div>
      {events.length > 0 ? (
        <ul className="activity-list">
          {events.map((event) => (
            <li className="activity-item" key={event.id}>
              <time className="activity-time" dateTime={event.startsAt}>
                {showDate && <span className="activity-date">{formatDate(event.startsAt)}</span>}
                <span>{formatTime(event.startsAt)}</span>
              </time>
              <span className="activity-markers" aria-hidden="true">
                {getCalendarEventColors(event.memberIds, event.isFamilyEvent).map((color, index) => (
                  <span
                    className="activity-marker"
                    style={{ backgroundColor: color }}
                    key={`${event.id}-${index}`}
                  />
                ))}
              </span>
              <span className="activity-details">
                <strong>{event.title}</strong>
                <span>{getEventParticipantLabel(event.memberIds, event.isFamilyEvent)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">{emptyMessage}</p>
      )}
    </section>
  )
}

export default ActivityList
