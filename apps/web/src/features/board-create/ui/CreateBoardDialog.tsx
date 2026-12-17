import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Dialog, Input } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import { useCreateBoard } from '../model/useCreateBoard'

interface CreateBoardDialogProps {
  open: boolean
  onClose: () => void
  ownerId: string
}

export function CreateBoardDialog({
  open,
  onClose,
  ownerId,
}: CreateBoardDialogProps) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const createBoard = useCreateBoard()

  function handleClose() {
    setTitle('')
    setError(null)
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Board title is required.')
      return
    }
    setError(null)
    try {
      await createBoard.mutateAsync({ title: trimmed, ownerId })
      handleClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create board'))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Create board"
      description="Give your board a name to get started."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="board-title" className="block text-sm font-medium text-slate-700">
            Board title
          </label>
          <Input
            id="board-title"
            autoFocus
            maxLength={80}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Product roadmap"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createBoard.isPending}>
            {createBoard.isPending ? 'Creating…' : 'Create board'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
