import { CircleCheck, X } from 'lucide-react'
import { useLibrary } from '../data/library'

// Confirms a collection was deleted and offers Undo while it can still be restored
export default function DeletedToast() {
  const { recentlyDeleted, undoDeleteCollection, dismissDeleted } = useLibrary()

  return (
    // The live region stays mounted so screen readers announce the message when it appears
    <div className="toast-region" role="status" aria-live="polite">
      {recentlyDeleted && (
        <div className="toast">
          <CircleCheck size={18} strokeWidth={1.5} aria-hidden="true" />
          <p className="toast-message">
            Collection “{recentlyDeleted.name}” deleted
            {recentlyDeleted.images.length > 0 &&
              ` with its ${recentlyDeleted.images.length} ${
                recentlyDeleted.images.length === 1 ? 'photo' : 'photos'
              }`}
            .
          </p>
          <button type="button" className="toast-undo" onClick={undoDeleteCollection}>
            UNDO
          </button>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss message"
            title="Dismiss"
            onClick={dismissDeleted}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
