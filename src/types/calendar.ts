import type { FamilyMemberId } from '../data/familyMembers'

export type CalendarProvider = 'family-hub' | 'google-calendar'

export type CalendarCategory =
  | 'family'
  | 'school'
  | 'work'
  | 'health'
  | 'leisure'
  | 'sport'
  | 'other'

export type CalendarViewMode = 'month' | 'week' | 'day'
export type RecurrenceFrequency = 'weekly' | 'biweekly' | 'monthly'

export type CalendarRecurrence = {
  frequency: RecurrenceFrequency
}

export type CalendarEvent = {
  id: string
  title: string
  startsAt: string
  endsAt?: string
  description: string
  category: CalendarCategory
  memberIds: FamilyMemberId[]
  isFamilyEvent: boolean
  recurrence: CalendarRecurrence | null
  source: {
    provider: CalendarProvider
    externalId?: string
  }
}

export type CalendarEventDraft = Omit<CalendarEvent, 'id' | 'source'>

export type CalendarOccurrenceException =
  | {
      seriesId: string
      originalDateKey: string
      type: 'cancelled'
    }
  | {
      seriesId: string
      originalDateKey: string
      type: 'modified'
      event: CalendarEvent
    }

export type CalendarEventOccurrence = {
  id: string
  event: CalendarEvent
  originalDateKey: string
  seriesId?: string
}

export type CalendarStorage = {
  version: 2
  events: CalendarEvent[]
  exceptions: CalendarOccurrenceException[]
}
