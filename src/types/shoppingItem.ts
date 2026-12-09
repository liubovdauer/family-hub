import type { FamilyMemberId } from '../data/familyMembers'

export type ShoppingCategory =
  | 'produce'
  | 'dairy'
  | 'meat-fish'
  | 'bakery'
  | 'drinks'
  | 'household'
  | 'other'

export type ShoppingUnit = 'piece' | 'kg' | 'g' | 'liter' | 'pack'
export type ShoppingItemStatus = 'open' | 'purchased'

export type ShoppingItem = {
  id: string
  name: string
  quantity: number | null
  unit: ShoppingUnit | null
  category: ShoppingCategory
  status: ShoppingItemStatus
  addedByMemberId: FamilyMemberId | null
  createdAt: string
  updatedAt: string
}

export type ShoppingItemDraft = Omit<
  ShoppingItem,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>

export type ShoppingListStorage = {
  version: 1
  items: ShoppingItem[]
}

export type ShoppingItemSaveResult =
  | { status: 'saved' }
  | { status: 'duplicate'; duplicate: ShoppingItem; canMerge: boolean }
  | { status: 'error' }
