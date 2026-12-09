import { useState } from 'react'

import ShoppingItemFormDialog from '../components/shopping/ShoppingItemFormDialog'
import ShoppingListSection from '../components/shopping/ShoppingListSection'
import '../components/shopping/ShoppingList.css'
import useShoppingList from '../hooks/useShoppingList'
import type { ShoppingItem } from '../types/shoppingItem'

function ShoppingListPage() {
  const {
    items,
    error,
    isLoading,
    canWrite,
    saveItem,
    mergeDuplicate,
    setItemStatus,
    deleteItem,
    clearPurchasedItems,
  } = useShoppingList()
  const [dialogItem, setDialogItem] = useState<ShoppingItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const openItems = items.filter((item) => item.status === 'open')
  const purchasedItems = items.filter((item) => item.status === 'purchased')

  function openCreateDialog() {
    setDialogItem(null)
    setIsDialogOpen(true)
  }

  function openEditDialog(item: ShoppingItem) {
    setDialogItem(item)
    setIsDialogOpen(true)
  }

  function closeDialog() {
    setIsDialogOpen(false)
    setDialogItem(null)
  }

  function handleDelete(item: ShoppingItem) {
    if (!window.confirm(`Möchtest du „${item.name}“ wirklich aus der Einkaufsliste löschen?`)) {
      return
    }
    deleteItem(item.id)
  }

  function handleClearPurchased() {
    if (purchasedItems.length === 0) return
    const message = purchasedItems.length === 1
      ? 'Möchtest du den gekauften Artikel endgültig entfernen?'
      : `Möchtest du alle ${purchasedItems.length} gekauften Artikel endgültig entfernen?`
    if (!window.confirm(message)) return
    clearPurchasedItems()
  }

  return (
    <div className="shopping-page">
      <div className="shopping-page-heading">
        <div>
          <span className="shopping-page-eyebrow">GEMEINSAM EINKAUFEN</span>
          <h2>Einkaufsliste</h2>
        </div>
        <p>Alles, was eure Familie für den nächsten Einkauf braucht.</p>
        <button
          type="button"
          className="shopping-add-button"
          onClick={openCreateDialog}
          disabled={!canWrite}
        >
          <span className="shopping-add-icon" aria-hidden="true">+</span>
          Artikel hinzufügen
        </button>
      </div>

      {error && <p className="shopping-page-error" role="alert">{error}</p>}

      {isLoading ? (
        <p className="family-data-loading" role="status">Einkaufslistendaten werden geladen …</p>
      ) : (
        <div className="shopping-list-sections">
          <ShoppingListSection
            title="Offene Artikel"
            items={openItems}
            emptyMessage="Die Einkaufsliste ist leer. Ihr könnt euch entspannt auf den nächsten Einkauf freuen."
            canWrite={canWrite}
            onStatusChange={(item, status) => setItemStatus(item.id, status)}
            onEdit={openEditDialog}
            onDelete={handleDelete}
          />
          <ShoppingListSection
            title="Gekauft"
            items={purchasedItems}
            emptyMessage="Gekaufte Artikel erscheinen hier, bis ihr sie entfernt."
            canWrite={canWrite}
            onStatusChange={(item, status) => setItemStatus(item.id, status)}
            onEdit={openEditDialog}
            onDelete={handleDelete}
            onClearAll={handleClearPurchased}
          />
        </div>
      )}

      {isDialogOpen && (
        <ShoppingItemFormDialog
          item={dialogItem}
          storageError={error}
          onClose={closeDialog}
          onSave={saveItem}
          onMergeDuplicate={mergeDuplicate}
        />
      )}
    </div>
  )
}

export default ShoppingListPage
