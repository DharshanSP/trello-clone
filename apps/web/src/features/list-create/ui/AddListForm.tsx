import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Input } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import { useCreateList } from '../model/useCreateList'

interface AddListFormProps {
  boardId: string
  nextPosition: number
}

export function AddListForm({ boardId, nextPosition }: AddListFormProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const createList = useCreateList(boardId)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('List title is required.')
      return
    }
    setError(null)
    try {
      await createList.mutateAsync({ title: trimmed, position: nextPosition })
      setTitle('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create list'))
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-xl bg-white/20 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-white/30 sm:w-72"
      >
        <Plus className="h-4 w-4" />
        Add another list
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full shrink-0 rounded-xl bg-column p-2 shadow-card sm:w-72"
    >
      <div className="flex items-center justify-between gap-2 px-1 pb-2">
        <span className="text-sm font-semibold text-slate-700">New list</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setOpen(false)
            setError(null)
            setTitle('')
          }}
          aria-label="Cancel adding list"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <Input
        autoFocus
        maxLength={60}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="List title"
        aria-label="List title"
      />
      {error && (
        <p role="alert" className="mt-2 px-1 text-xs text-red-600">
          {error}
        </p>
      )}
      <div className="mt-2">
        <Button type="submit" size="sm" disabled={createList.isPending}>
          {createList.isPending ? 'Adding…' : 'Add list'}
        </Button>
      </div>
    </form>
  )
}
