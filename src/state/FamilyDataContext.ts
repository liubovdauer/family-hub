import { createContext } from 'react'

import type { CalendarEventDraft, CalendarStorage } from '../types/calendar'
import type {
  ShoppingItem,
  ShoppingItemDraft,
  ShoppingItemSaveResult,
  ShoppingListStorage,
} from '../types/shoppingItem'
import type { FamilyTask, FamilyTaskDraft, TaskStorage } from '../types/task'

export type FamilyDataContextValue = {
  calendar: {
    events: CalendarStorage['events']
    exceptions: CalendarStorage['exceptions']
    isLoading: boolean
    error: string | null
    canWrite: boolean
    saveEvent: (draft: CalendarEventDraft, existingId?: string) => Promise<boolean>
    saveOccurrenceOverride: (
      seriesId: string,
      originalDateKey: string,
      draft: CalendarEventDraft,
    ) => Promise<boolean>
    deleteOccurrence: (seriesId: string, originalDateKey: string) => Promise<boolean>
    deleteEvent: (eventId: string) => Promise<boolean>
  }
  tasks: {
    tasks: TaskStorage['tasks']
    isLoading: boolean
    error: string | null
    canWrite: boolean
    saveTask: (draft: FamilyTaskDraft, existingId?: string) => Promise<boolean>
    setTaskStatus: (taskId: string, status: FamilyTask['status']) => Promise<boolean>
    deleteTask: (taskId: string) => Promise<boolean>
  }
  shoppingList: {
    items: ShoppingListStorage['items']
    isLoading: boolean
    error: string | null
    canWrite: boolean
    saveItem: (draft: ShoppingItemDraft, existingId?: string) => Promise<ShoppingItemSaveResult>
    mergeDuplicate: (
      draft: ShoppingItemDraft,
      duplicateId: string,
    ) => Promise<ShoppingItemSaveResult>
    setItemStatus: (itemId: string, status: ShoppingItem['status']) => Promise<boolean>
    deleteItem: (itemId: string) => Promise<boolean>
    clearPurchasedItems: () => Promise<boolean>
  }
}

export const FamilyDataContext = createContext<FamilyDataContextValue | null>(null)
