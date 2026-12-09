import type {
  ShoppingItem,
  ShoppingItemDraft,
  ShoppingItemSaveResult,
  ShoppingListStorage,
} from '../types/shoppingItem'
import {
  canMergeShoppingQuantity,
  normalizeShoppingItemName,
} from '../utils/shoppingListUtils'
import type { ServiceMutation } from './serviceTypes'

export function saveShoppingItem(
  storage: ShoppingListStorage,
  draft: ShoppingItemDraft,
  existingId?: string,
): ServiceMutation<ShoppingListStorage, ShoppingItemSaveResult> {
  const existingItem = existingId
    ? storage.items.find((item) => item.id === existingId)
    : undefined
  if (existingId && !existingItem) {
    return {
      data: null,
      result: { status: 'error' },
      error: 'Der zu bearbeitende Artikel wurde nicht gefunden.',
    }
  }

  const duplicate = storage.items.find(
    (item) =>
      item.id !== existingItem?.id &&
      normalizeShoppingItemName(item.name) === normalizeShoppingItemName(draft.name),
  )
  if (duplicate) {
    return {
      data: null,
      result: {
        status: 'duplicate',
        duplicate,
        canMerge: canMergeShoppingQuantity(duplicate, draft),
      },
    }
  }

  const timestamp = new Date().toISOString()
  const item: ShoppingItem = {
    ...draft,
    name: draft.name.trim().replace(/\s+/g, ' '),
    status: existingItem?.status ?? 'open',
    id: existingItem?.id ?? crypto.randomUUID(),
    createdAt: existingItem?.createdAt ?? timestamp,
    updatedAt: timestamp,
  }
  const items = existingItem
    ? storage.items.map((currentItem) =>
        currentItem.id === existingItem.id ? item : currentItem,
      )
    : [...storage.items, item]

  return {
    data: { ...storage, items },
    result: { status: 'saved' },
  }
}

export function mergeShoppingDuplicate(
  storage: ShoppingListStorage,
  draft: ShoppingItemDraft,
  duplicateId: string,
): ServiceMutation<ShoppingListStorage, ShoppingItemSaveResult> {
  const existingItem = storage.items.find((item) => item.id === duplicateId)
  if (
    !existingItem ||
    normalizeShoppingItemName(existingItem.name) !== normalizeShoppingItemName(draft.name)
  ) {
    return {
      data: null,
      result: { status: 'error' },
      error: 'Der doppelte Artikel wurde nicht gefunden. Bitte versuche es erneut.',
    }
  }
  if (!canMergeShoppingQuantity(existingItem, draft)) {
    return {
      data: null,
      result: { status: 'duplicate', duplicate: existingItem, canMerge: false },
    }
  }

  const quantity =
    existingItem.quantity === null
      ? draft.quantity
      : draft.quantity === null
        ? existingItem.quantity
        : existingItem.quantity + draft.quantity
  const unit = quantity === null
    ? null
    : existingItem.quantity === null
      ? draft.unit
      : existingItem.unit
  const updatedItem: ShoppingItem = {
    ...existingItem,
    quantity,
    unit,
    status: 'open',
    addedByMemberId: existingItem.addedByMemberId ?? draft.addedByMemberId,
    updatedAt: new Date().toISOString(),
  }
  const items = storage.items.map((item) =>
    item.id === existingItem.id ? updatedItem : item,
  )

  return { data: { ...storage, items }, result: { status: 'saved' } }
}

export function setShoppingItemStatus(
  storage: ShoppingListStorage,
  itemId: string,
  status: ShoppingItem['status'],
): ServiceMutation<ShoppingListStorage, boolean> {
  if (!storage.items.some((item) => item.id === itemId)) {
    return {
      data: null,
      result: false,
      error: 'Der Artikel zum Ändern wurde nicht gefunden.',
    }
  }

  const timestamp = new Date().toISOString()
  const items = storage.items.map((item) =>
    item.id === itemId ? { ...item, status, updatedAt: timestamp } : item,
  )
  return { data: { ...storage, items }, result: true }
}

export function deleteShoppingItem(
  storage: ShoppingListStorage,
  itemId: string,
): ServiceMutation<ShoppingListStorage, boolean> {
  if (!storage.items.some((item) => item.id === itemId)) {
    return {
      data: null,
      result: false,
      error: 'Der zu löschende Artikel wurde nicht gefunden.',
    }
  }

  return {
    data: { ...storage, items: storage.items.filter((item) => item.id !== itemId) },
    result: true,
  }
}

export function clearPurchasedShoppingItems(
  storage: ShoppingListStorage,
): ServiceMutation<ShoppingListStorage, boolean> {
  return {
    data: { ...storage, items: storage.items.filter((item) => item.status !== 'purchased') },
    result: true,
  }
}
