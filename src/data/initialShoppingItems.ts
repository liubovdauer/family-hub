import type { ShoppingItem } from '../types/shoppingItem'

export function createInitialShoppingItems(): ShoppingItem[] {
  const timestamp = new Date().toISOString()

  return [
    {
      id: 'milk',
      name: 'Milch',
      quantity: 2,
      unit: 'liter',
      category: 'dairy',
      status: 'open',
      addedByMemberId: 'mama',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'apples',
      name: 'Äpfel',
      quantity: 1,
      unit: 'kg',
      category: 'produce',
      status: 'open',
      addedByMemberId: 'sofia',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'bread',
      name: 'Vollkornbrot',
      quantity: 1,
      unit: 'piece',
      category: 'bakery',
      status: 'open',
      addedByMemberId: 'papa',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'pasta',
      name: 'Nudeln',
      quantity: 2,
      unit: 'pack',
      category: 'other',
      status: 'purchased',
      addedByMemberId: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ]
}
