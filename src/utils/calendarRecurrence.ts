import { getLocalDateKey } from './calendarDateUtils'
import type {
  CalendarEvent,
  CalendarEventOccurrence,
  CalendarOccurrenceException,
} from '../types/calendar'

function dateDifferenceInDays(first: Date, second: Date): number {
  const firstDay = Date.UTC(first.getFullYear(), first.getMonth(), first.getDate())
  const secondDay = Date.UTC(second.getFullYear(), second.getMonth(), second.getDate())
  return Math.round((secondDay - firstDay) / 86_400_000)
}

function isOccurrenceDate(master: CalendarEvent, targetDate: Date): boolean {
  if (!master.recurrence) return false

  const anchorDate = new Date(master.startsAt)
  const dayDifference = dateDifferenceInDays(anchorDate, targetDate)
  if (dayDifference < 0) return false

  if (master.recurrence.frequency === 'weekly') {
    return dayDifference % 7 === 0
  }
  if (master.recurrence.frequency === 'biweekly') {
    return dayDifference % 14 === 0
  }

  const monthDifference =
    (targetDate.getFullYear() - anchorDate.getFullYear()) * 12 +
    targetDate.getMonth() - anchorDate.getMonth()
  if (monthDifference < 0) return false

  const lastDayOfTargetMonth = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth() + 1,
    0,
  ).getDate()
  const expectedDay = Math.min(anchorDate.getDate(), lastDayOfTargetMonth)
  return targetDate.getDate() === expectedDay
}

function localDateTimeOnDate(date: Date, timeSource: Date): string {
  const occurrence = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    timeSource.getMilliseconds(),
  )

  return occurrence.toISOString()
}

function createOccurrenceEvent(master: CalendarEvent, occurrenceDate: Date): CalendarEvent {
  const masterStart = new Date(master.startsAt)
  const occurrenceStart = localDateTimeOnDate(occurrenceDate, masterStart)
  let occurrenceEnd: string | undefined

  if (master.endsAt) {
    const masterEnd = new Date(master.endsAt)
    const endDayOffset = dateDifferenceInDays(masterStart, masterEnd)
    const endDate = new Date(
      occurrenceDate.getFullYear(),
      occurrenceDate.getMonth(),
      occurrenceDate.getDate() + endDayOffset,
    )
    occurrenceEnd = localDateTimeOnDate(endDate, masterEnd)
  }

  return {
    ...master,
    startsAt: occurrenceStart,
    ...(occurrenceEnd ? { endsAt: occurrenceEnd } : {}),
  }
}

function isDateWithinRange(dateTime: string, startKey: string, endKey: string): boolean {
  const dateKey = getLocalDateKey(new Date(dateTime))
  return dateKey >= startKey && dateKey <= endKey
}

function exceptionKey(seriesId: string, dateKey: string): string {
  return `${seriesId}::${dateKey}`
}

export function getOccurrencesForRange(
  events: readonly CalendarEvent[],
  exceptions: readonly CalendarOccurrenceException[],
  rangeStart: Date,
  rangeEnd: Date,
): CalendarEventOccurrence[] {
  const start = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate())
  const end = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth(), rangeEnd.getDate())
  const startKey = getLocalDateKey(start)
  const endKey = getLocalDateKey(end)
  const exceptionsByKey = new Map(
    exceptions.map((exception) => [
      exceptionKey(exception.seriesId, exception.originalDateKey),
      exception,
    ]),
  )
  const handledExceptions = new Set<string>()
  const occurrences: CalendarEventOccurrence[] = []

  for (const event of events) {
    if (!event.recurrence) {
      if (isDateWithinRange(event.startsAt, startKey, endKey)) {
        const dateKey = getLocalDateKey(new Date(event.startsAt))
        occurrences.push({ id: event.id, event, originalDateKey: dateKey })
      }
      continue
    }

    for (
      const date = new Date(start);
      date <= end;
      date.setDate(date.getDate() + 1)
    ) {
      const dateKey = getLocalDateKey(date)
      if (!isOccurrenceDate(event, date)) continue

      const key = exceptionKey(event.id, dateKey)
      const exception = exceptionsByKey.get(key)
      if (exception?.type === 'cancelled') {
        handledExceptions.add(key)
        continue
      }
      if (exception?.type === 'modified') {
        handledExceptions.add(key)
        if (isDateWithinRange(exception.event.startsAt, startKey, endKey)) {
          occurrences.push({
            id: `${event.id}@${dateKey}`,
            event: exception.event,
            originalDateKey: dateKey,
            seriesId: event.id,
          })
        }
        continue
      }

      occurrences.push({
        id: `${event.id}@${dateKey}`,
        event: createOccurrenceEvent(event, date),
        originalDateKey: dateKey,
        seriesId: event.id,
      })
    }
  }

  for (const exception of exceptions) {
    if (exception.type !== 'modified') continue
    const key = exceptionKey(exception.seriesId, exception.originalDateKey)
    if (handledExceptions.has(key) || !isDateWithinRange(exception.event.startsAt, startKey, endKey)) {
      continue
    }

    occurrences.push({
      id: `${exception.seriesId}@${exception.originalDateKey}`,
      event: exception.event,
      originalDateKey: exception.originalDateKey,
      seriesId: exception.seriesId,
    })
  }

  return occurrences.sort(
    (first, second) =>
      new Date(first.event.startsAt).getTime() - new Date(second.event.startsAt).getTime(),
  )
}

export function getOccurrencesForDate(
  occurrences: readonly CalendarEventOccurrence[],
  date: Date,
): CalendarEventOccurrence[] {
  const dateKey = getLocalDateKey(date)
  return occurrences.filter(
    (occurrence) => getLocalDateKey(new Date(occurrence.event.startsAt)) === dateKey,
  )
}
