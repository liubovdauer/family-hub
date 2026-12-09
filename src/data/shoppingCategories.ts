import type { ShoppingCategory, ShoppingUnit } from '../types/shoppingItem'

export const SHOPPING_CATEGORIES: readonly {
  id: ShoppingCategory
  label: string
}[] = [
  { id: 'produce', label: 'Obst und Gemüse' },
  { id: 'dairy', label: 'Milchprodukte' },
  { id: 'meat-fish', label: 'Fleisch und Fisch' },
  { id: 'bakery', label: 'Backwaren' },
  { id: 'drinks', label: 'Getränke' },
  { id: 'household', label: 'Haushalt' },
  { id: 'other', label: 'Sonstiges' },
]

export const SHOPPING_UNITS: readonly {
  id: ShoppingUnit
  label: string
}[] = [
  { id: 'piece', label: 'Stück' },
  { id: 'kg', label: 'kg' },
  { id: 'g', label: 'g' },
  { id: 'liter', label: 'Liter' },
  { id: 'pack', label: 'Packung' },
]
