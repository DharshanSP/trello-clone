import { useState } from 'react'
import { Button, Dialog } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import type { BoardList } from '@/entities/list'
import { useDeleteList } from '../model/useListMutations'

interface DeleteListDialogProps {
  open: boolean
  onClose: () => void
  boardId: string
  list: BoardList
}

export function DeleteListDialog({
  open,
  onClose,
  boardId,
  list,
}: DeleteListDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const deleteList = useDeleteList(boardId)

  async function handleDelete() {
    setError(null)
    try {
      await deleteList.mutateAsync(list.id)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete list'))
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Delete list">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Delete “{list.title}” and all of its cards? This cannot be undone.
        </p>
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            disabled={deleteList.isPending}
          >
            {deleteList.isPending ? 'Deleting…' : 'Delete list'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
