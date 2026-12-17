import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Dialog, Input, Textarea } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import type { Card } from '@/entities/card'
import { useDeleteCard, useUpdateCard } from '../model/useCardMutations'

interface CardEditorDialogProps {
  open: boolean
  onClose: () => void
  boardId: string
  card: Card
}

export function CardEditorDialog({
  open,
  onClose,
  boardId,
  card,
}: CardEditorDialogProps) {
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description ?? '')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const updateCard = useUpdateCard(boardId)
  const deleteCard = useDeleteCard(boardId)

  useEffect(() => {
    if (open) {
      setTitle(card.title)
      setDescription(card.description ?? '')
      setConfirmingDelete(false)
      setError(null)
    }
  }, [open, card.title, card.description])

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Card title is required.')
      return
    }
    setError(null)
    try {
      await updateCard.mutateAsync({
        id: card.id,
        title: trimmed,
        description: description.trim() ? description.trim() : null,
      })
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update card'))
    }
  }

  async function handleDelete() {
    setError(null)
    try {
      await deleteCard.mutateAsync(card.id)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete card'))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Card details"
      description="Edit the card title and description."
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="card-title" className="block text-sm font-medium text-slate-700">
            Title
          </label>
          <Input
            id="card-title"
            autoFocus
            maxLength={140}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="card-description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <Textarea
            id="card-description"
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add more details…"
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
          <Button type="submit" disabled={updateCard.isPending}>
            {updateCard.isPending ? 'Saving…' : 'Save changes'}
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
            Delete card
          </Button>
        ) : (
          <div className="space-y-3 rounded-lg bg-red-50 p-3">
            <p className="text-sm text-red-800">
              Delete “{card.title}”? This cannot be undone.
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
                disabled={deleteCard.isPending}
              >
                {deleteCard.isPending ? 'Deleting…' : 'Delete forever'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  )
}
