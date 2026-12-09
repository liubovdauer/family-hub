import { FAMILY_MEMBERS } from '../data/familyMembers'
import { SHOPPING_CATEGORIES, SHOPPING_UNITS } from '../data/shoppingCategories'
import type {
  ShoppingItem,
  ShoppingItemDraft,
  ShoppingUnit,
} from '../types/shoppingItem'

export function normalizeShoppingItemName(name: string): string {
  return name
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('de-DE')
}

export function canMergeShoppingQuantity(
  existing: Pick<ShoppingItem, 'quantity' | 'unit'>,
  incoming: Pick<ShoppingItemDraft, 'quantity' | 'unit'>,
): boolean {
  return (
    existing.quantity === null ||
    incoming.quantity === null ||
    existing.unit === incoming.unit
  )
}

export function formatShoppingQuantity(
  quantity: number | null,
  unit: ShoppingUnit | null,
): string {
  if (quantity === null || unit === null) return 'Keine Mengenangabe'
  const unitLabel = unit === 'pack' && quantity !== 1
    ? 'Packungen'
    : SHOPPING_UNITS.find((item) => item.id === unit)?.label ?? unit
  return `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 }).format(quantity)} ${unitLabel}`
}

export function getAddedByName(memberId: ShoppingItem['addedByMemberId']): string | null {
  if (!memberId) return null
  return FAMILY_MEMBERS.find((member) => member.id === memberId)?.name ?? null
}

export function groupItemsByCategory(items: readonly ShoppingItem[]) {
  return SHOPPING_CATEGORIES.flatMap((category) => {
    const categoryItems = items
      .filter((item) => item.category === category.id)
      .sort((first, second) => first.name.localeCompare(second.name, 'de'))
    return categoryItems.length > 0 ? [{ ...category, items: categoryItems }] : []
  })
}
