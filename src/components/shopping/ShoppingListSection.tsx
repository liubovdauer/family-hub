import { FAMILY_MEMBERS } from '../../data/familyMembers'
import type { ShoppingItem } from '../../types/shoppingItem'
import { getAddedByName, formatShoppingQuantity, groupItemsByCategory } from '../../utils/shoppingListUtils'

type ShoppingListSectionProps = {
  title: string
  items: readonly ShoppingItem[]
  emptyMessage: string
  canWrite: boolean
  onStatusChange: (item: ShoppingItem, status: ShoppingItem['status']) => void
  onEdit: (item: ShoppingItem) => void
  onDelete: (item: ShoppingItem) => void
  onClearAll?: () => void
}

function ShoppingListSection({
  title,
  items,
  emptyMessage,
  canWrite,
  onStatusChange,
  onEdit,
  onDelete,
  onClearAll,
}: ShoppingListSectionProps) {
  const groups = groupItemsByCategory(items)

  return (
    <section className="shopping-list-panel" aria-label={title}>
      <div className="shopping-panel-heading">
        <div>
          <h3>{title}</h3>
          <span className="shopping-panel-count">{items.length}</span>
        </div>
        {onClearAll && (
          <button
            type="button"
            className="shopping-clear-button"
            onClick={onClearAll}
            disabled={!canWrite || items.length === 0}
          >
            Gekaufte entfernen
          </button>
        )}
      </div>

      {groups.length > 0 ? (
        <div className="shopping-category-groups">
          {groups.map((group) => (
            <section className="shopping-category-group" key={group.id} aria-label={group.label}>
              <h4>{group.label}</h4>
              <ul className="shopping-item-list">
                {group.items.map((item) => {
                  const addedByName = getAddedByName(item.addedByMemberId)
                  const memberColor = FAMILY_MEMBERS.find(
                    (member) => member.id === item.addedByMemberId,
                  )?.color
                  return (
                    <li
                      className={`shopping-item-row${item.status === 'purchased' ? ' is-purchased' : ''}`}
                      key={item.id}
                    >
                      <input
                        type="checkbox"
                        className="shopping-item-checkbox"
                        checked={item.status === 'purchased'}
                        disabled={!canWrite}
                        onChange={() =>
                          onStatusChange(
                            item,
                            item.status === 'open' ? 'purchased' : 'open',
                          )
                        }
                        aria-label={
                          item.status === 'open'
                            ? `Als gekauft markieren: ${item.name}`
                            : `Wieder öffnen: ${item.name}`
                        }
                      />
                      <div className="shopping-item-details">
                        <strong>{item.name}</strong>
                        <span className="shopping-item-quantity">
                          {formatShoppingQuantity(item.quantity, item.unit)}
                        </span>
                        {addedByName && (
                          <span className="shopping-added-by">
                            <span
                              className="shopping-member-dot"
                              style={{ backgroundColor: memberColor }}
                            />
                            Hinzugefügt von {addedByName}
                          </span>
                        )}
                      </div>
                      <div className="shopping-item-actions">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          disabled={!canWrite}
                        >
                          Bearbeiten
                        </button>
                        <button
                          type="button"
                          className="shopping-delete-action"
                          onClick={() => onDelete(item)}
                          disabled={!canWrite}
                        >
                          Löschen
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="shopping-empty-state">{emptyMessage}</p>
      )}
    </section>
  )
}

export default ShoppingListSection
