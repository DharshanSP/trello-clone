import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Dialog, Input } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import type { Board } from '@/entities/board'
import { useDeleteBoard, useUpdateBoard } from '../model/useBoardMutations'

interface EditBoardDialogProps {
  open: boolean
  onClose: () => void
  board: Board
}

export function EditBoardDialog({
  open,
  onClose,
  board,
}: EditBoardDialogProps) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(board.title)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const updateBoard = useUpdateBoard()
  const deleteBoard = useDeleteBoard()

  useEffect(() => {
    if (open) {
      setTitle(board.title)
      setConfirmingDelete(false)
      setError(null)
    }
  }, [open, board.title])

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Board title is required.')
      return
    }
    setError(null)
    try {
      await updateBoard.mutateAsync({ id: board.id, title: trimmed })
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update board'))
    }
  }

  async function handleDelete() {
    setError(null)
    try {
      await deleteBoard.mutateAsync(board.id)
      onClose()
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete board'))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Board settings"
      description="Rename this board or delete it permanently."
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="edit-board-title" className="block text-sm font-medium text-slate-700">
            Board title
          </label>
          <Input
            id="edit-board-title"
            autoFocus
            maxLength={80}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateBoard.isPending}>
            {updateBoard.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>

      <div className="mt-6 border-t border-slate-200 pt-4">
        {!confirmingDelete ? (
          <Button
            variant="ghost"
            className="text-red-600 hover:bg-red-50"
            onClick={() => setConfirmingDelete(true)}
          >
            Delete board
          </Button>
        ) : (
          <div className="space-y-3 rounded-lg bg-red-50 p-3">
            <p className="text-sm text-red-800">
              Delete “{board.title}” and all of its lists and cards? This cannot
              be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmingDelete(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleDelete}
                disabled={deleteBoard.isPending}
              >
                {deleteBoard.isPending ? 'Deleting…' : 'Delete forever'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  )
}
