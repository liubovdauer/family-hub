import type { CalendarEvent } from '../types/calendar'
import type { FamilyMemberId } from './familyMembers'
import { getLocalDateTime } from '../utils/calendarDateUtils'

function event(
  referenceDate: Date,
  dayOffset: number,
  hour: number,
  minute: number,
  details: Omit<CalendarEvent, 'id' | 'startsAt' | 'source'> & { id: string },
): CalendarEvent {
  const startDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + dayOffset,
  )

  return {
    ...details,
    startsAt: getLocalDateTime(startDate, hour, minute),
    source: { provider: 'family-hub' },
  }
}

export function createInitialCalendarEvents(referenceDate = new Date()): CalendarEvent[] {
  const todayOffset = 0
  const memberIds = (...ids: FamilyMemberId[]) => ids

  return [
    event(referenceDate, todayOffset, 15, 15, {
      id: 'school-pickup',
      title: 'Sofia von der Schule abholen',
      description: 'Treffpunkt am Haupteingang.',
      category: 'school',
      memberIds: memberIds('sofia', 'mama'),
      isFamilyEvent: false,
      recurrence: null,
    }),
    event(referenceDate, todayOffset, 17, 0, {
      id: 'football-training',
      title: 'Fußballtraining',
      description: 'Sportkleidung und Trinkflasche mitnehmen.',
      category: 'leisure',
      memberIds: memberIds('robert', 'papa'),
      isFamilyEvent: false,
      recurrence: { frequency: 'weekly' },
    }),
    event(referenceDate, todayOffset, 18, 0, {
      id: 'parcel-pickup',
      title: 'Paket abholen',
      description: 'Abholung in der Paketstation.',
      category: 'other',
      memberIds: [],
      isFamilyEvent: false,
      recurrence: null,
    }),
    event(referenceDate, todayOffset, 19, 0, {
      id: 'family-dinner',
      title: 'Gemeinsames Abendessen',
      description: 'Abendessen zuhause.',
      category: 'family',
      memberIds: [],
      isFamilyEvent: true,
      recurrence: { frequency: 'weekly' },
    }),
    event(referenceDate, 1, 10, 0, {
      id: 'library-visit',
      title: 'Bücherei',
      description: 'Bücher zurückgeben und neue ausleihen.',
      category: 'leisure',
      memberIds: memberIds('sofia'),
      isFamilyEvent: false,
      recurrence: null,
    }),
    event(referenceDate, 2, 16, 30, {
      id: 'dentist-appointment',
      title: 'Zahnarzttermin',
      description: 'Bitte Versichertenkarte mitbringen.',
      category: 'health',
      memberIds: memberIds('robert', 'mama'),
      isFamilyEvent: false,
      recurrence: null,
    }),
    event(referenceDate, 4, 9, 30, {
      id: 'farmers-market',
      title: 'Wochenmarkt',
      description: 'Obst und Gemüse für die Woche einkaufen.',
      category: 'family',
      memberIds: memberIds('mama', 'sofia'),
      isFamilyEvent: false,
      recurrence: { frequency: 'weekly' },
    }),
    event(referenceDate, 9, 18, 30, {
      id: 'monthly-family-planning',
      title: 'Monatlicher Familienrat',
      description: 'Gemeinsam die Termine für den nächsten Monat planen.',
      category: 'family',
      memberIds: [],
      isFamilyEvent: true,
      recurrence: { frequency: 'monthly' },
    }),
  ]
}
