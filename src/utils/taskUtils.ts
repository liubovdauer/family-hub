import type { FamilyTask, TaskPriority } from '../types/task'
import { getLocalDateKey } from './calendarDateUtils'

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Niedrig',
  normal: 'Normal',
  high: 'Hoch',
}

export function sortTasksByDueDate(tasks: readonly FamilyTask[]): FamilyTask[] {
  return [...tasks].sort((first, second) => {
    if (first.dueDate === null) return second.dueDate === null ? 0 : 1
    if (second.dueDate === null) return -1
    return first.dueDate.localeCompare(second.dueDate)
  })
}

export function formatTaskDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export function isTaskOverdue(task: FamilyTask, today = new Date()): boolean {
  return task.status === 'open' && task.dueDate !== null &&
    task.dueDate < getLocalDateKey(today)
}

export function getTaskPriorityLabel(priority: TaskPriority): string {
  return PRIORITY_LABELS[priority]
}

