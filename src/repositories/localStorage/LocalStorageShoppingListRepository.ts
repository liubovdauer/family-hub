import { FAMILY_MEMBERS } from '../../data/familyMembers'
import { createInitialShoppingItems } from '../../data/initialShoppingItems'
import { SHOPPING_CATEGORIES, SHOPPING_UNITS } from '../../data/shoppingCategories'
import type { ShoppingItem, ShoppingListStorage } from '../../types/shoppingItem'
import type {
  RepositoryLoadResult,
  ShoppingListRepository,
} from '../repositoryTypes'

const STORAGE_KEY = 'family-hub.shopping-list.v1'
const categoryIds = new Set<string>(SHOPPING_CATEGORIES.map((category) => category.id))
const unitIds = new Set<string>(SHOPPING_UNITS.map((unit) => unit.id))
const memberIds = new Set<string>(FAMILY_MEMBERS.map((member) => member.id))
const statuses = new Set(['open', 'purchased'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isShoppingItem(value: unknown): value is ShoppingItem {
  if (!isRecord(value)) return false
  const quantityIsValid =
    value.quantity === null ||
    (typeof value.quantity === 'number' && Number.isFinite(value.quantity) && value.quantity > 0)
  const unitIsValid =
    value.unit === null || (typeof value.unit === 'string' && unitIds.has(value.unit))
  const quantityAndUnitMatch =
    value.quantity === null ? value.unit === null : value.unit !== null

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    quantityIsValid &&
    unitIsValid &&
    quantityAndUnitMatch &&
    typeof value.category === 'string' &&
    categoryIds.has(value.category) &&
    typeof value.status === 'string' &&
    statuses.has(value.status) &&
    (value.addedByMemberId === null ||
      (typeof value.addedByMemberId === 'string' && memberIds.has(value.addedByMemberId))) &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(value.updatedAt))
  )
}

function isShoppingListStorage(value: unknown): value is ShoppingListStorage {
  return (
    isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.items) &&
    value.items.every(isShoppingItem)
  )
}

function loadShoppingList(): RepositoryLoadResult<ShoppingListStorage> {
  try {
    const storedList = localStorage.getItem(STORAGE_KEY)
    if (storedList !== null) {
      const parsedList: unknown = JSON.parse(storedList)
      if (!isShoppingListStorage(parsedList)) {
        return {
          data: { version: 1, items: [] },
          error: 'Gespeicherte Einkaufslistendaten sind ungültig und wurden nicht überschrieben.',
          canWrite: false,
        }
      }

      return { data: parsedList, error: null, canWrite: true }
    }

    const initialItems = createInitialShoppingItems()
    const storage: ShoppingListStorage = { version: 1, items: initialItems }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage))
    return { data: storage, error: null, canWrite: true }
  } catch {
    return {
      data: { version: 1, items: [] },
      error: 'Die Einkaufsliste konnte nicht aus dem Browserspeicher geladen werden.',
      canWrite: false,
    }
  }
}

export class LocalStorageShoppingListRepository implements ShoppingListRepository {
  async load(): Promise<RepositoryLoadResult<ShoppingListStorage>> {
    return loadShoppingList()
  }

  async save(data: ShoppingListStorage): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      throw new Error('Die Einkaufsliste konnte nicht im Browserspeicher gesichert werden.')
    }
  }
}
