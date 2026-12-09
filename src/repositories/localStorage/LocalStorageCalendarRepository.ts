import { CALENDAR_CATEGORIES, FAMILY_MEMBERS } from '../../data/familyMembers'
import { createInitialCalendarEvents } from '../../data/initialCalendarEvents'
import type {
  CalendarEvent,
  CalendarOccurrenceException,
  CalendarStorage,
} from '../../types/calendar'
import type {
  CalendarRepository,
  RepositoryLoadResult,
} from '../repositoryTypes'

const STORAGE_KEY = 'family-hub.calendar-events.v2'
const LEGACY_STORAGE_KEY = 'family-hub.calendar-events.v1'
const categoryIds = new Set<string>(CALENDAR_CATEGORIES.map((category) => category.id))
const memberIds = new Set<string>(FAMILY_MEMBERS.map((member) => member.id))

type LegacyCalendarEvent = Omit<CalendarEvent, 'recurrence'> & {
  isRecurring: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCalendarEvent(value: unknown): value is CalendarEvent {
  if (!isRecord(value) || !isRecord(value.source)) return false

  const memberListIsValid =
    Array.isArray(value.memberIds) &&
    value.memberIds.every((memberId) => typeof memberId === 'string' && memberIds.has(memberId))

  const sourceIsValid =
    value.source.provider === 'family-hub' || value.source.provider === 'google-calendar'
  const recurrenceIsValid =
    value.recurrence === null ||
    (isRecord(value.recurrence) &&
      (value.recurrence.frequency === 'weekly' ||
        value.recurrence.frequency === 'biweekly' ||
        value.recurrence.frequency === 'monthly'))

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.startsAt === 'string' &&
    !Number.isNaN(Date.parse(value.startsAt)) &&
    (value.endsAt === undefined ||
      (typeof value.endsAt === 'string' && !Number.isNaN(Date.parse(value.endsAt)))) &&
    typeof value.description === 'string' &&
    typeof value.category === 'string' &&
    categoryIds.has(value.category) &&
    memberListIsValid &&
    typeof value.isFamilyEvent === 'boolean' &&
    (!value.isFamilyEvent || (Array.isArray(value.memberIds) && value.memberIds.length === 0)) &&
    recurrenceIsValid &&
    sourceIsValid &&
    (value.source.externalId === undefined || typeof value.source.externalId === 'string')
  )
}

function isLegacyCalendarEvent(value: unknown): value is LegacyCalendarEvent {
  if (!isRecord(value) || typeof value.isRecurring !== 'boolean') return false
  return isCalendarEvent({ ...value, recurrence: null })
}

function isOccurrenceException(value: unknown): value is CalendarOccurrenceException {
  if (!isRecord(value) || typeof value.seriesId !== 'string') return false
  if (
    typeof value.originalDateKey !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.originalDateKey)
  ) {
    return false
  }

  if (value.type === 'cancelled') return true
  return (
    value.type === 'modified' &&
    isCalendarEvent(value.event) &&
    value.event.recurrence === null
  )
}

function isCalendarStorage(value: unknown): value is CalendarStorage {
  if (!isRecord(value) || value.version !== 2) return false
  if (
    !Array.isArray(value.events) ||
    !value.events.every(isCalendarEvent) ||
    !Array.isArray(value.exceptions) ||
    !value.exceptions.every(isOccurrenceException)
  ) {
    return false
  }

  const recurringIds = new Set(
    value.events
      .filter(isCalendarEvent)
      .filter((event) => event.recurrence !== null)
      .map((event) => event.id),
  )
  return value.exceptions.every(
    (exception) => isOccurrenceException(exception) && recurringIds.has(exception.seriesId),
  )
}

function migrateLegacyEvent(event: LegacyCalendarEvent): CalendarEvent {
  return {
    id: event.id,
    title: event.title,
    startsAt: event.startsAt,
    ...(event.endsAt ? { endsAt: event.endsAt } : {}),
    description: event.description,
    category: event.category,
    memberIds: event.memberIds,
    isFamilyEvent: event.isFamilyEvent,
    recurrence: null,
    source: event.source,
  }
}

function result(
  data: CalendarStorage,
  error: string | null = null,
  canWrite = true,
): RepositoryLoadResult<CalendarStorage> {
  return { data, error, canWrite }
}

function emptyStorage(): CalendarStorage {
  return { version: 2, events: [], exceptions: [] }
}

function loadCalendar(): RepositoryLoadResult<CalendarStorage> {
  try {
    const storedCalendar = localStorage.getItem(STORAGE_KEY)
    if (storedCalendar !== null) {
      const parsedCalendar: unknown = JSON.parse(storedCalendar)
      if (!isCalendarStorage(parsedCalendar)) {
        return result(
          emptyStorage(),
          'Gespeicherte Kalenderdaten sind ungültig und wurden nicht überschrieben.',
          false,
        )
      }

      return result(parsedCalendar)
    }

    const legacyCalendar = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (legacyCalendar !== null) {
      const parsedEvents: unknown = JSON.parse(legacyCalendar)
      if (!Array.isArray(parsedEvents) || !parsedEvents.every(isLegacyCalendarEvent)) {
        return result(
          emptyStorage(),
          'Die vorhandenen Kalenderdaten konnten nicht migriert werden und wurden nicht überschrieben.',
          false,
        )
      }

      const migratedCalendar: CalendarStorage = {
        version: 2,
        events: parsedEvents.map(migrateLegacyEvent),
        exceptions: [],
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedCalendar))
      return result(migratedCalendar)
    }

    const initialCalendar: CalendarStorage = {
      version: 2,
      events: createInitialCalendarEvents(),
      exceptions: [],
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCalendar))
    return result(initialCalendar)
  } catch {
    return result(
      emptyStorage(),
      'Der Kalender konnte nicht aus dem Browserspeicher geladen werden.',
      false,
    )
  }
}

export class LocalStorageCalendarRepository implements CalendarRepository {
  async load(): Promise<RepositoryLoadResult<CalendarStorage>> {
    return loadCalendar()
  }

  async save(data: CalendarStorage): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      throw new Error('Die Änderungen konnten nicht im Browserspeicher gesichert werden.')
    }
  }
}
