import { getLocalDateKey } from '../utils/calendarDateUtils'
import type { FamilyTask } from '../types/task'

function dateOffsetFromToday(offset: number): string {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  return getLocalDateKey(date)
}

export function createInitialTasks(): FamilyTask[] {
  const timestamp = new Date().toISOString()

  return [
    {
      id: 'pack-sports-bag',
      title: 'Fußballtasche packen',
      description: 'Trikot, Schuhe und Trinkflasche bereitlegen.',
      dueDate: dateOffsetFromToday(0),
      priority: 'high',
      status: 'open',
      assigneeIds: ['papa'],
      isFamilyTask: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'prepare-lunchboxes',
      title: 'Brotdosen für morgen vorbereiten',
      description: '',
      dueDate: dateOffsetFromToday(0),
      priority: 'normal',
      status: 'open',
      assigneeIds: [],
      isFamilyTask: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'return-library-books',
      title: 'Bücher in der Bücherei zurückgeben',
      description: '',
      dueDate: dateOffsetFromToday(2),
      priority: 'low',
      status: 'open',
      assigneeIds: ['sofia'],
      isFamilyTask: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'fold-laundry',
      title: 'Wäsche zusammenlegen',
      description: '',
      dueDate: dateOffsetFromToday(-1),
      priority: 'normal',
      status: 'completed',
      assigneeIds: ['papa'],
      isFamilyTask: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ]
}
