import type { CalendarEvent, CalendarViewMode } from '../types/calendar'

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('de-DE', { weekday: 'short' })
const MONTH_FORMATTER = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })
const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const TIME_FORMATTER = new Intl.DateTimeFormat('de-DE', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getDateFromKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function getLocalDateTime(date: Date, hour: number, minute: number): string {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError('Die Uhrzeit muss zwischen 00:00 und 23:59 liegen.')
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new RangeError('Die Minutenangabe ist ungültig.')
  }

  const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute)
  if (
    localDate.getHours() !== hour ||
    localDate.getMinutes() !== minute
  ) {
    throw new RangeError('Diese lokale Uhrzeit existiert wegen der Zeitumstellung nicht.')
  }

  return localDate.toISOString()
}

export function getLocalDateTimeFromInputs(dateKey: string, time: string): string {
  const [hour, minute] = time.split(':').map(Number)
  return getLocalDateTime(getDateFromKey(dateKey), hour, minute)
}

export function getDateInputValue(dateTime: string): string {
  return getLocalDateKey(new Date(dateTime))
}

export function getTimeInputValue(dateTime: string): string {
  const date = new Date(dateTime)
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${hour}:${minute}`
}

export function getEventDateKey(event: CalendarEvent): string {
  return getLocalDateKey(new Date(event.startsAt))
}

export function getEventsForDate(events: readonly CalendarEvent[], date: Date): CalendarEvent[] {
  const dateKey = getLocalDateKey(date)
  return events
    .filter((event) => getEventDateKey(event) === dateKey)
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt))
}

export function getMonthGridDates(date: Date): Date[] {
  const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7
  const firstGridDate = new Date(
    firstOfMonth.getFullYear(),
    firstOfMonth.getMonth(),
    firstOfMonth.getDate() - mondayOffset,
  )
  const lastOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  const sundayOffset = (7 - ((lastOfMonth.getDay() + 6) % 7) - 1) % 7
  const lastGridDate = new Date(
    lastOfMonth.getFullYear(),
    lastOfMonth.getMonth(),
    lastOfMonth.getDate() + sundayOffset,
  )
  const dates: Date[] = []

  for (
    const current = new Date(firstGridDate);
    current <= lastGridDate;
    current.setDate(current.getDate() + 1)
  ) {
    dates.push(new Date(current))
  }

  return dates
}

export function getWeekDates(date: Date): Date[] {
  const mondayOffset = (date.getDay() + 6) % 7
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - mondayOffset)

  return Array.from({ length: 7 }, (_, index) =>
    new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index),
  )
}

export function moveCalendarDate(
  date: Date,
  view: CalendarViewMode,
  direction: -1 | 1,
): Date {
  if (view === 'month') {
    return new Date(date.getFullYear(), date.getMonth() + direction, 1)
  }

  const daysToMove = view === 'week' ? 7 * direction : direction
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + daysToMove)
}

export function formatCalendarRange(date: Date, view: CalendarViewMode): string {
  if (view === 'month') {
    const label = MONTH_FORMATTER.format(date)
    return label.charAt(0).toLocaleUpperCase('de-DE') + label.slice(1)
  }

  if (view === 'day') {
    return new Intl.DateTimeFormat('de-DE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  }

  const [first, , , , , , last] = getWeekDates(date)
  return `${SHORT_DATE_FORMATTER.format(first)} – ${SHORT_DATE_FORMATTER.format(last)}`
}

export function formatWeekday(date: Date): string {
  return WEEKDAY_FORMATTER.format(date)
}

export function formatShortDate(date: Date): string {
  return SHORT_DATE_FORMATTER.format(date)
}

export function formatTime(dateTime: string): string {
  return TIME_FORMATTER.format(new Date(dateTime))
}
