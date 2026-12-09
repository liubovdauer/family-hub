import type {
  CalendarEvent,
  CalendarEventDraft,
  CalendarOccurrenceException,
  CalendarStorage,
} from '../types/calendar'
import type { ServiceMutation } from './serviceTypes'

export function saveCalendarEvent(
  storage: CalendarStorage,
  draft: CalendarEventDraft,
  existingId?: string,
): ServiceMutation<CalendarStorage, boolean> {
  const existingEvent = existingId
    ? storage.events.find((event) => event.id === existingId)
    : undefined

  if (existingId && !existingEvent) {
    return {
      data: null,
      result: false,
      error: 'Der zu bearbeitende Termin wurde nicht gefunden.',
    }
  }

  const event: CalendarEvent = {
    ...draft,
    id: existingEvent?.id ?? crypto.randomUUID(),
    source: existingEvent?.source ?? { provider: 'family-hub' },
  }
  const events = existingEvent
    ? storage.events.map((currentEvent) =>
        currentEvent.id === existingEvent.id ? event : currentEvent,
      )
    : [...storage.events, event]
  const exceptions =
    existingEvent?.recurrence && !event.recurrence
      ? storage.exceptions.filter((exception) => exception.seriesId !== existingEvent.id)
      : storage.exceptions

  return {
    data: { ...storage, events, exceptions },
    result: true,
  }
}

export function saveCalendarOccurrenceOverride(
  storage: CalendarStorage,
  seriesId: string,
  originalDateKey: string,
  draft: CalendarEventDraft,
): ServiceMutation<CalendarStorage, boolean> {
  const series = storage.events.find((event) => event.id === seriesId && event.recurrence)
  if (!series) {
    return {
      data: null,
      result: false,
      error: 'Die Terminserie zu diesem Vorkommen wurde nicht gefunden.',
    }
  }

  const existingException = storage.exceptions.find(
    (exception) =>
      exception.seriesId === seriesId &&
      exception.originalDateKey === originalDateKey &&
      exception.type === 'modified',
  )
  const event: CalendarEvent = {
    ...draft,
    id: existingException?.type === 'modified'
      ? existingException.event.id
      : crypto.randomUUID(),
    recurrence: null,
    source: existingException?.type === 'modified'
      ? existingException.event.source
      : series.source,
  }
  const exceptions: CalendarOccurrenceException[] = [
    ...storage.exceptions.filter(
      (exception) =>
        exception.seriesId !== seriesId || exception.originalDateKey !== originalDateKey,
    ),
    { seriesId, originalDateKey, type: 'modified', event },
  ]

  return {
    data: { ...storage, exceptions },
    result: true,
  }
}

export function deleteCalendarOccurrence(
  storage: CalendarStorage,
  seriesId: string,
  originalDateKey: string,
): ServiceMutation<CalendarStorage, boolean> {
  if (!storage.events.some((event) => event.id === seriesId && event.recurrence)) {
    return {
      data: null,
      result: false,
      error: 'Die Terminserie zu diesem Vorkommen wurde nicht gefunden.',
    }
  }

  const exceptions: CalendarOccurrenceException[] = [
    ...storage.exceptions.filter(
      (exception) =>
        exception.seriesId !== seriesId || exception.originalDateKey !== originalDateKey,
    ),
    { seriesId, originalDateKey, type: 'cancelled' },
  ]
  return { data: { ...storage, exceptions }, result: true }
}

export function deleteCalendarEvent(
  storage: CalendarStorage,
  eventId: string,
): ServiceMutation<CalendarStorage, boolean> {
  if (!storage.events.some((event) => event.id === eventId)) {
    return {
      data: null,
      result: false,
      error: 'Der zu löschende Termin wurde nicht gefunden.',
    }
  }

  return {
    data: {
      ...storage,
      events: storage.events.filter((event) => event.id !== eventId),
      exceptions: storage.exceptions.filter((exception) => exception.seriesId !== eventId),
    },
    result: true,
  }
}
