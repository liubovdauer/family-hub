import type { FamilyTask, FamilyTaskDraft, TaskStorage } from '../types/task'
import type { ServiceMutation } from './serviceTypes'

export function saveTask(
  storage: TaskStorage,
  draft: FamilyTaskDraft,
  existingId?: string,
): ServiceMutation<TaskStorage, boolean> {
  const existingTask = existingId
    ? storage.tasks.find((task) => task.id === existingId)
    : undefined
  if (existingId && !existingTask) {
    return {
      data: null,
      result: false,
      error: 'Die zu bearbeitende Aufgabe wurde nicht gefunden.',
    }
  }

  const timestamp = new Date().toISOString()
  const task: FamilyTask = {
    ...draft,
    id: existingTask?.id ?? crypto.randomUUID(),
    createdAt: existingTask?.createdAt ?? timestamp,
    updatedAt: timestamp,
  }
  const tasks = existingTask
    ? storage.tasks.map((currentTask) =>
        currentTask.id === existingTask.id ? task : currentTask,
      )
    : [...storage.tasks, task]

  return { data: { ...storage, tasks }, result: true }
}

export function setTaskStatus(
  storage: TaskStorage,
  taskId: string,
  status: FamilyTask['status'],
): ServiceMutation<TaskStorage, boolean> {
  const existingTask = storage.tasks.find((task) => task.id === taskId)
  if (!existingTask) {
    return {
      data: null,
      result: false,
      error: 'Die zu ändernde Aufgabe wurde nicht gefunden.',
    }
  }

  const timestamp = new Date().toISOString()
  const tasks = storage.tasks.map((task) =>
    task.id === taskId ? { ...task, status, updatedAt: timestamp } : task,
  )
  return { data: { ...storage, tasks }, result: true }
}

export function deleteTask(
  storage: TaskStorage,
  taskId: string,
): ServiceMutation<TaskStorage, boolean> {
  if (!storage.tasks.some((task) => task.id === taskId)) {
    return {
      data: null,
      result: false,
      error: 'Die zu löschende Aufgabe wurde nicht gefunden.',
    }
  }

  return {
    data: { ...storage, tasks: storage.tasks.filter((task) => task.id !== taskId) },
    result: true,
  }
}
