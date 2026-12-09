import { useState } from 'react'
import type { FormEvent } from 'react'

import { FAMILY_MEMBERS } from '../../data/familyMembers'
import { SHOPPING_CATEGORIES, SHOPPING_UNITS } from '../../data/shoppingCategories'
import type { FamilyMemberId } from '../../data/familyMembers'
import type {
  ShoppingCategory,
  ShoppingItem,
  ShoppingItemDraft,
  ShoppingItemSaveResult,
  ShoppingUnit,
} from '../../types/shoppingItem'
import { formatShoppingQuantity } from '../../utils/shoppingListUtils'

type ShoppingItemFormDialogProps = {
  item: ShoppingItem | null
  storageError: string | null
  onClose: () => void
  onSave: (
    draft: ShoppingItemDraft,
    existingId?: string,
  ) => Promise<ShoppingItemSaveResult>
  onMergeDuplicate: (
    draft: ShoppingItemDraft,
    duplicateId: string,
  ) => Promise<ShoppingItemSaveResult>
}

type PendingDuplicate = {
  item: ShoppingItem
  canMerge: boolean
  draft: ShoppingItemDraft
}

function ShoppingItemFormDialog({
  item,
  storageError,
  onClose,
  onSave,
  onMergeDuplicate,
}: ShoppingItemFormDialogProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [quantity, setQuantity] = useState(item?.quantity?.toString() ?? '')
  const [unit, setUnit] = useState<ShoppingUnit>(item?.unit ?? 'piece')
  const [category, setCategory] = useState<ShoppingCategory>(item?.category ?? 'other')
  const [addedByMemberId, setAddedByMemberId] = useState<FamilyMemberId | ''>(
    item?.addedByMemberId ?? '',
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingDuplicate, setPendingDuplicate] = useState<PendingDuplicate | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  function clearDuplicateNotice() {
    setPendingDuplicate(null)
  }

  function buildDraft(): ShoppingItemDraft | null {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setFormError('Bitte gib einen Artikelnamen ein.')
      return null
    }

    const quantityValue = quantity.trim() === '' ? null : Number(quantity)
    if (quantityValue !== null && (!Number.isFinite(quantityValue) || quantityValue <= 0)) {
      setFormError('Die Menge muss eine Zahl größer als null sein.')
      return null
    }

    return {
      name: trimmedName,
      quantity: quantityValue,
      unit: quantityValue === null ? null : unit,
      category,
      addedByMemberId: addedByMemberId || null,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    clearDuplicateNotice()
    const draft = buildDraft()
    if (!draft) return

    setIsSaving(true)
    try {
      const result = await onSave(draft, item?.id)
      if (result.status === 'saved') {
        onClose()
      } else if (result.status === 'duplicate') {
        setPendingDuplicate({
          item: result.duplicate,
          canMerge: result.canMerge && item === null,
          draft,
        })
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Der Artikel konnte nicht gespeichert werden.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleMergeDuplicate() {
    if (!pendingDuplicate) return
    setIsSaving(true)
    try {
      const result = await onMergeDuplicate(pendingDuplicate.draft, pendingDuplicate.item.id)
      if (result.status === 'saved') {
        onClose()
      } else if (result.status === 'duplicate') {
        setPendingDuplicate({
          item: result.duplicate,
          canMerge: result.canMerge && item === null,
          draft: pendingDuplicate.draft,
        })
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Die Mengen konnten nicht zusammengeführt werden.')
    } finally {
      setIsSaving(false)
    }
  }

  const existingQuantity = pendingDuplicate
    ? formatShoppingQuantity(pendingDuplicate.item.quantity, pendingDuplicate.item.unit)
    : ''
  const incomingQuantity = pendingDuplicate
    ? formatShoppingQuantity(pendingDuplicate.draft.quantity, pendingDuplicate.draft.unit)
    : ''

  return (
    <div className="shopping-dialog-backdrop">
      <section
        className="shopping-item-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shopping-item-dialog-title"
      >
        <div className="shopping-dialog-heading">
          <div>
            <span className="shopping-dialog-eyebrow">GEMEINSAM EINKAUFEN</span>
            <h2 id="shopping-item-dialog-title">
              {item ? 'Artikel bearbeiten' : 'Artikel hinzufügen'}
            </h2>
          </div>
          <button
            type="button"
            className="shopping-dialog-close"
            onClick={onClose}
            aria-label="Dialog schließen"
          >
            ×
          </button>
        </div>

        <form className="shopping-item-form" onSubmit={handleSubmit}>
          <label className="shopping-form-field">
            <span>Artikel</span>
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                clearDuplicateNotice()
              }}
              placeholder="z. B. Bananen"
            />
          </label>

          <div className="shopping-form-row">
            <label className="shopping-form-field">
              <span>Menge <span className="shopping-optional-label">(optional)</span></span>
              <input
                type="number"
                min="0.001"
                step="any"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value)
                  clearDuplicateNotice()
                }}
                placeholder="z. B. 2"
              />
            </label>
            <label className="shopping-form-field">
              <span>Einheit</span>
              <select
                value={unit}
                disabled={quantity.trim() === ''}
                onChange={(event) => {
                  const selectedUnit = SHOPPING_UNITS.find(
                    (entry) => entry.id === event.target.value,
                  )
                  if (selectedUnit) {
                    setUnit(selectedUnit.id)
                    clearDuplicateNotice()
                  }
                }}
              >
                {SHOPPING_UNITS.map((entry) => (
                  <option value={entry.id} key={entry.id}>{entry.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="shopping-form-field">
            <span>Kategorie</span>
            <select
              value={category}
              onChange={(event) => {
                const selectedCategory = SHOPPING_CATEGORIES.find(
                  (entry) => entry.id === event.target.value,
                )
                if (selectedCategory) {
                  setCategory(selectedCategory.id)
                  clearDuplicateNotice()
                }
              }}
            >
              {SHOPPING_CATEGORIES.map((entry) => (
                <option value={entry.id} key={entry.id}>{entry.label}</option>
              ))}
            </select>
          </label>

          <label className="shopping-form-field">
            <span>Hinzugefügt von <span className="shopping-optional-label">(optional)</span></span>
            <select
              value={addedByMemberId}
              onChange={(event) => {
                const value = event.target.value
                const selectedMember = FAMILY_MEMBERS.find((member) => member.id === value)
                setAddedByMemberId(selectedMember?.id ?? '')
                clearDuplicateNotice()
              }}
            >
              <option value="">Keine Person auswählen</option>
              {FAMILY_MEMBERS.map((member) => (
                <option value={member.id} key={member.id}>{member.name}</option>
              ))}
            </select>
          </label>

          {pendingDuplicate && (
            <div className="shopping-duplicate-notice" role="status">
              <strong>„{pendingDuplicate.item.name}“ ist bereits in der Liste.</strong>
              {pendingDuplicate.canMerge ? (
                <>
                  <p>
                    Vorhanden: {existingQuantity}. Hinzufügen: {incomingQuantity}.
                  </p>
                  <button type="button" onClick={handleMergeDuplicate} disabled={isSaving}>
                    Mengen zusammenführen
                  </button>
                </>
              ) : (
                <p>
                  Es wird kein zweiter Artikel angelegt. {item
                    ? 'Bitte ändere den Namen oder bearbeite den vorhandenen Eintrag.'
                    : 'Die Einheiten lassen sich nicht addieren. Bitte bearbeite den vorhandenen Eintrag.'}
                </p>
              )}
            </div>
          )}

          {formError && <p className="shopping-form-error" role="alert">{formError}</p>}
          {storageError && <p className="shopping-form-error" role="alert">{storageError}</p>}

          <div className="shopping-dialog-actions">
            <button type="button" className="shopping-cancel-button" onClick={onClose} disabled={isSaving}>
              Abbrechen
            </button>
            <button type="submit" className="shopping-save-button" disabled={isSaving}>
              {item ? 'Speichern' : 'Hinzufügen'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default ShoppingItemFormDialog
