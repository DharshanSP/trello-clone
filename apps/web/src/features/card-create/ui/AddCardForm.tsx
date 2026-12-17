import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Textarea } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import { useCreateCard } from '../model/useCreateCard'

interface AddCardFormProps {
  boardId: string
  listId: string
  nextPosition: number
}

export function AddCardForm({
  boardId,
  listId,
  nextPosition,
}: AddCardFormProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const createCard = useCreateCard(boardId)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Card title is required.')
      return
    }
    setError(null)
    try {
      await createCard.mutateAsync({ listId, title: trimmed, position: nextPosition })
      setTitle('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create card'))
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
      >
        <Plus className="h-4 w-4" />
        Add a card
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        autoFocus
        rows={2}
        maxLength={140}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Enter a title for this card…"
        aria-label="Card title"
        className="resize-none"
      />
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={createCard.isPending}>
          {createCard.isPending ? 'Adding…' : 'Add card'}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setOpen(false)
            setTitle('')
            setError(null)
          }}
          aria-label="Cancel adding card"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </form>
  )
}
