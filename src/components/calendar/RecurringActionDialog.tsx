type RecurrenceScope = 'occurrence' | 'series'
type RecurringAction = 'edit' | 'delete'

type RecurringActionDialogProps = {
  action: RecurringAction
  eventTitle: string
  onChoose: (scope: RecurrenceScope) => void
  onClose: () => void
}

function RecurringActionDialog({
  action,
  eventTitle,
  onChoose,
  onClose,
}: RecurringActionDialogProps) {
  const verb = action === 'edit' ? 'bearbeiten' : 'löschen'

  return (
    <div className="calendar-dialog-backdrop">
      <section
        className="calendar-event-dialog recurrence-scope-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recurrence-scope-title"
      >
        <div className="calendar-dialog-heading">
          <div>
            <span className="calendar-dialog-eyebrow">Wiederkehrender Termin</span>
            <h2 id="recurrence-scope-title">Was möchtest du {verb}?</h2>
            <p className="recurrence-scope-event">{eventTitle}</p>
          </div>
          <button
            type="button"
            className="calendar-dialog-close"
            onClick={onClose}
            aria-label="Dialog schließen"
          >
            ×
          </button>
        </div>

        <div className="recurrence-scope-options">
          <button type="button" onClick={() => onChoose('occurrence')}>
            <strong>Nur dieses Vorkommen {verb}</strong>
            <span>Alle anderen Termine der Serie bleiben unverändert.</span>
          </button>
          <button
            type="button"
            className={action === 'delete' ? 'is-destructive' : ''}
            onClick={() => onChoose('series')}
          >
            <strong>Die ganze Serie {verb}</strong>
            <span>
              {action === 'delete'
                ? 'Alle Termine dieser Serie einschließlich Ausnahmen werden entfernt.'
                : 'Die Änderung gilt für die gesamte Serie.'}
            </span>
          </button>
        </div>

        <div className="calendar-dialog-actions">
          <button type="button" className="calendar-cancel-button" onClick={onClose}>
            Abbrechen
          </button>
        </div>
      </section>
    </div>
  )
}

export default RecurringActionDialog
