import type { CalendarStorage } from '../types/calendar'
import type { ShoppingListStorage } from '../types/shoppingItem'
import type { TaskStorage } from '../types/task'

export type RepositoryLoadResult<T> = {
  data: T
  error: string | null
  canWrite: boolean
}

export interface CalendarRepository {
  load(): Promise<RepositoryLoadResult<CalendarStorage>>
  save(data: CalendarStorage): Promise<void>
}

export interface TasksRepository {
  load(): Promise<RepositoryLoadResult<TaskStorage>>
  save(data: TaskStorage): Promise<void>
}

export interface ShoppingListRepository {
  load(): Promise<RepositoryLoadResult<ShoppingListStorage>>
  save(data: ShoppingListStorage): Promise<void>
}
