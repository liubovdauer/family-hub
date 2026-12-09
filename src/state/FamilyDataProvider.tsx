import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { PropsWithChildren } from 'react'

import { LocalStorageCalendarRepository } from '../repositories/localStorage/LocalStorageCalendarRepository'
import { LocalStorageShoppingListRepository } from '../repositories/localStorage/LocalStorageShoppingListRepository'
import { LocalStorageTasksRepository } from '../repositories/localStorage/LocalStorageTasksRepository'
import type { RepositoryLoadResult } from '../repositories/repositoryTypes'
import {
  deleteCalendarEvent,
  deleteCalendarOccurrence,
  saveCalendarEvent,
  saveCalendarOccurrenceOverride,
} from '../services/calendarService'
import {
  clearPurchasedShoppingItems,
  deleteShoppingItem,
  mergeShoppingDuplicate,
  saveShoppingItem,
  setShoppingItemStatus,
} from '../services/shoppingListService'
import { deleteTask, saveTask, setTaskStatus } from '../services/tasksService'
import type {
  CalendarEventDraft,
  CalendarStorage,
} from '../types/calendar'
import type {
  ShoppingItem,
  ShoppingItemDraft,
  ShoppingListStorage,
} from '../types/shoppingItem'
import type { FamilyTask, FamilyTaskDraft, TaskStorage } from '../types/task'
import type { ServiceMutation } from '../services/serviceTypes'
import { FamilyDataContext } from './FamilyDataContext'

type RepositoryState<T> = {
  data: T
  isLoading: boolean
  error: string | null
  canWrite: boolean
}

const emptyCalendar: CalendarStorage = { version: 2, events: [], exceptions: [] }
const emptyTasks: TaskStorage = { version: 1, tasks: [] }
const emptyShoppingList: ShoppingListStorage = { version: 1, items: [] }

function initialState<T>(data: T): RepositoryState<T> {
  return { data, isLoading: true, error: null, canWrite: false }
}

function serviceFailure(reason: unknown, fallback: string): string {
  return reason instanceof Error && reason.message ? reason.message : fallback
}

async function loadRepository<T>(
  repository: { load: () => Promise<RepositoryLoadResult<T>> },
  fallbackData: T,
  fallbackError: string,
): Promise<RepositoryLoadResult<T>> {
  try {
    return await repository.load()
  } catch (reason) {
    return {
      data: fallbackData,
      error: serviceFailure(reason, fallbackError),
      canWrite: false,
    }
  }
}

export function FamilyDataProvider({ children }: PropsWithChildren) {
  const repositories = useMemo(
    () => ({
      calendar: new LocalStorageCalendarRepository(),
      tasks: new LocalStorageTasksRepository(),
      shoppingList: new LocalStorageShoppingListRepository(),
    }),
    [],
  )

  const [calendarState, setCalendarState] = useState(() => initialState(emptyCalendar))
  const [tasksState, setTasksState] = useState(() => initialState(emptyTasks))
  const [shoppingState, setShoppingState] = useState(() => initialState(emptyShoppingList))

  const calendarRef = useRef(calendarState)
  const tasksRef = useRef(tasksState)
  const shoppingRef = useRef(shoppingState)
  const mutationQueue = useRef<Promise<void>>(Promise.resolve())

  const updateCalendar = useCallback((next: RepositoryState<CalendarStorage>) => {
    calendarRef.current = next
    setCalendarState(next)
  }, [])
  const updateTasks = useCallback((next: RepositoryState<TaskStorage>) => {
    tasksRef.current = next
    setTasksState(next)
  }, [])
  const updateShopping = useCallback((next: RepositoryState<ShoppingListStorage>) => {
    shoppingRef.current = next
    setShoppingState(next)
  }, [])

  const enqueue = useCallback(<T,>(operation: () => Promise<T>): Promise<T> => {
    const queued = mutationQueue.current.then(operation, operation)
    mutationQueue.current = queued.then(() => undefined, () => undefined)
    return queued
  }, [])

  useEffect(() => {
    let active = true
    void Promise.all([
      loadRepository(
        repositories.calendar,
        emptyCalendar,
        'Der Kalender konnte nicht geladen werden.',
      ),
      loadRepository(repositories.tasks, emptyTasks, 'Aufgaben konnten nicht geladen werden.'),
      loadRepository(
        repositories.shoppingList,
        emptyShoppingList,
        'Die Einkaufsliste konnte nicht geladen werden.',
      ),
    ]).then(([calendar, tasks, shoppingList]) => {
      if (!active) return
      updateCalendar({ ...calendar, isLoading: false })
      updateTasks({ ...tasks, isLoading: false })
      updateShopping({ ...shoppingList, isLoading: false })
    })

    return () => {
      active = false
    }
  }, [repositories, updateCalendar, updateShopping, updateTasks])

  const persistMutation = useCallback(
    <TStorage, TResult,>(
      currentRef: { current: RepositoryState<TStorage> },
      repository: { save: (data: TStorage) => Promise<void> },
      update: (next: RepositoryState<TStorage>) => void,
      mutate: (data: TStorage) => ServiceMutation<TStorage, TResult>,
      failureResult: TResult,
      saveFailureMessage: string,
    ): Promise<TResult> => enqueue(async () => {
      const current = currentRef.current
      if (current.isLoading || !current.canWrite) return failureResult

      const outcome = mutate(current.data)
      if (outcome.error) {
        update({ ...current, error: outcome.error })
        return outcome.result
      }
      if (outcome.data === null) return outcome.result

      try {
        await repository.save(outcome.data)
      } catch (reason) {
        update({
          ...current,
          error: serviceFailure(reason, saveFailureMessage),
        })
        return failureResult
      }

      update({
        data: outcome.data,
        isLoading: false,
        error: null,
        canWrite: true,
      })
      return outcome.result
    }),
    [enqueue],
  )

  const saveEvent = useCallback(
    (draft: CalendarEventDraft, existingId?: string) =>
      persistMutation(
        calendarRef,
        repositories.calendar,
        updateCalendar,
        (data) => saveCalendarEvent(data, draft, existingId),
        false,
        'Die Änderungen konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.calendar, updateCalendar],
  )
  const saveOccurrenceOverride = useCallback(
    (seriesId: string, originalDateKey: string, draft: CalendarEventDraft) =>
      persistMutation(
        calendarRef,
        repositories.calendar,
        updateCalendar,
        (data) => saveCalendarOccurrenceOverride(data, seriesId, originalDateKey, draft),
        false,
        'Die Änderungen konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.calendar, updateCalendar],
  )
  const deleteOccurrence = useCallback(
    (seriesId: string, originalDateKey: string) =>
      persistMutation(
        calendarRef,
        repositories.calendar,
        updateCalendar,
        (data) => deleteCalendarOccurrence(data, seriesId, originalDateKey),
        false,
        'Die Änderungen konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.calendar, updateCalendar],
  )
  const removeCalendarEvent = useCallback(
    (eventId: string) =>
      persistMutation(
        calendarRef,
        repositories.calendar,
        updateCalendar,
        (data) => deleteCalendarEvent(data, eventId),
        false,
        'Die Änderungen konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.calendar, updateCalendar],
  )

  const saveTaskEntry = useCallback(
    (draft: FamilyTaskDraft, existingId?: string) =>
      persistMutation(
        tasksRef,
        repositories.tasks,
        updateTasks,
        (data) => saveTask(data, draft, existingId),
        false,
        'Die Aufgaben konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.tasks, updateTasks],
  )
  const changeTaskStatus = useCallback(
    (taskId: string, status: FamilyTask['status']) =>
      persistMutation(
        tasksRef,
        repositories.tasks,
        updateTasks,
        (data) => setTaskStatus(data, taskId, status),
        false,
        'Die Aufgaben konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.tasks, updateTasks],
  )
  const removeTask = useCallback(
    (taskId: string) =>
      persistMutation(
        tasksRef,
        repositories.tasks,
        updateTasks,
        (data) => deleteTask(data, taskId),
        false,
        'Die Aufgaben konnten nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.tasks, updateTasks],
  )

  const saveShoppingEntry = useCallback(
    (draft: ShoppingItemDraft, existingId?: string) =>
      persistMutation(
        shoppingRef,
        repositories.shoppingList,
        updateShopping,
        (data) => saveShoppingItem(data, draft, existingId),
        { status: 'error' },
        'Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.shoppingList, updateShopping],
  )
  const mergeShoppingEntry = useCallback(
    (draft: ShoppingItemDraft, duplicateId: string) =>
      persistMutation(
        shoppingRef,
        repositories.shoppingList,
        updateShopping,
        (data) => mergeShoppingDuplicate(data, draft, duplicateId),
        { status: 'error' },
        'Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.shoppingList, updateShopping],
  )
  const changeShoppingStatus = useCallback(
    (itemId: string, status: ShoppingItem['status']) =>
      persistMutation(
        shoppingRef,
        repositories.shoppingList,
        updateShopping,
        (data) => setShoppingItemStatus(data, itemId, status),
        false,
        'Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.shoppingList, updateShopping],
  )
  const removeShoppingItem = useCallback(
    (itemId: string) =>
      persistMutation(
        shoppingRef,
        repositories.shoppingList,
        updateShopping,
        (data) => deleteShoppingItem(data, itemId),
        false,
        'Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.shoppingList, updateShopping],
  )
  const clearPurchasedItems = useCallback(
    () =>
      persistMutation(
        shoppingRef,
        repositories.shoppingList,
        updateShopping,
        clearPurchasedShoppingItems,
        false,
        'Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.',
      ),
    [persistMutation, repositories.shoppingList, updateShopping],
  )

  const contextValue = useMemo(() => ({
    calendar: {
      events: calendarState.data.events,
      exceptions: calendarState.data.exceptions,
      isLoading: calendarState.isLoading,
      error: calendarState.error,
      canWrite: calendarState.canWrite,
      saveEvent,
      saveOccurrenceOverride,
      deleteOccurrence,
      deleteEvent: removeCalendarEvent,
    },
    tasks: {
      tasks: tasksState.data.tasks,
      isLoading: tasksState.isLoading,
      error: tasksState.error,
      canWrite: tasksState.canWrite,
      saveTask: saveTaskEntry,
      setTaskStatus: changeTaskStatus,
      deleteTask: removeTask,
    },
    shoppingList: {
      items: shoppingState.data.items,
      isLoading: shoppingState.isLoading,
      error: shoppingState.error,
      canWrite: shoppingState.canWrite,
      saveItem: saveShoppingEntry,
      mergeDuplicate: mergeShoppingEntry,
      setItemStatus: changeShoppingStatus,
      deleteItem: removeShoppingItem,
      clearPurchasedItems,
    },
  }), [
    calendarState,
    changeShoppingStatus,
    changeTaskStatus,
    clearPurchasedItems,
    mergeShoppingEntry,
    removeCalendarEvent,
    removeShoppingItem,
    removeTask,
    saveEvent,
    saveOccurrenceOverride,
    saveShoppingEntry,
    saveTaskEntry,
    deleteOccurrence,
    shoppingState,
    tasksState,
  ])

  return (
    <FamilyDataContext.Provider value={contextValue}>
      {children}
    </FamilyDataContext.Provider>
  )
}
