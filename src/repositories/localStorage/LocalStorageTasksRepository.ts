import { FAMILY_MEMBERS } from '../../data/familyMembers'
import { createInitialTasks } from '../../data/initialTasks'
import type { FamilyTask, TaskStorage } from '../../types/task'
import { getLocalDateKey } from '../../utils/calendarDateUtils'
import type {
  RepositoryLoadResult,
  TasksRepository,
} from '../repositoryTypes'

const STORAGE_KEY = 'family-hub.tasks.v1'
const memberIds = new Set<string>(FAMILY_MEMBERS.map((member) => member.id))
const priorities = new Set(['low', 'normal', 'high'])
const statuses = new Set(['open', 'completed'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return getLocalDateKey(new Date(year, month - 1, day)) === value
}

function isFamilyTask(value: unknown): value is FamilyTask {
  if (!isRecord(value)) return false
  const assigneeIdsAreValid =
    Array.isArray(value.assigneeIds) &&
    value.assigneeIds.every(
      (memberId) => typeof memberId === 'string' && memberIds.has(memberId),
    )
  const isFamilyTaskValid =
    typeof value.isFamilyTask === 'boolean' &&
    (value.isFamilyTask
      ? Array.isArray(value.assigneeIds) && value.assigneeIds.length === 0
      : Array.isArray(value.assigneeIds) && value.assigneeIds.length > 0)

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    (value.dueDate === null || isValidDateKey(value.dueDate)) &&
    typeof value.priority === 'string' &&
    priorities.has(value.priority) &&
    typeof value.status === 'string' &&
    statuses.has(value.status) &&
    assigneeIdsAreValid &&
    isFamilyTaskValid &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(value.updatedAt))
  )
}

function isTaskStorage(value: unknown): value is TaskStorage {
  return (
    isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isFamilyTask)
  )
}

function loadTasks(): RepositoryLoadResult<TaskStorage> {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY)
    if (storedTasks !== null) {
      const parsedTasks: unknown = JSON.parse(storedTasks)
      if (!isTaskStorage(parsedTasks)) {
        return {
          data: { version: 1, tasks: [] },
          error: 'Gespeicherte Aufgaben sind ungültig und wurden nicht überschrieben.',
          canWrite: false,
        }
      }

      return { data: parsedTasks, error: null, canWrite: true }
    }

    const initialTasks = createInitialTasks()
    const storage: TaskStorage = { version: 1, tasks: initialTasks }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage))
    return { data: storage, error: null, canWrite: true }
  } catch {
    return {
      data: { version: 1, tasks: [] },
      error: 'Aufgaben konnten nicht aus dem Browserspeicher geladen werden.',
      canWrite: false,
    }
  }
}

export class LocalStorageTasksRepository implements TasksRepository {
  async load(): Promise<RepositoryLoadResult<TaskStorage>> {
    return loadTasks()
  }

  async save(data: TaskStorage): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      throw new Error('Die Aufgaben konnten nicht im Browserspeicher gesichert werden.')
    }
  }
}
