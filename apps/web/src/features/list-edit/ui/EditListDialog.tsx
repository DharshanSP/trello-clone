import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Dialog, Input } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'
import type { BoardList } from '@/entities/list'
import { useUpdateList } from '../model/useListMutations'

interface EditListDialogProps {
  open: boolean
  onClose: () => void
  boardId: string
  list: BoardList
}

export function EditListDialog({
  open,
  onClose,
  boardId,
  list,
}: EditListDialogProps) {
  const [title, setTitle] = useState(list.title)
  const [error, setError] = useState<string | null>(null)
  const updateList = useUpdateList(boardId)

  useEffect(() => {
    if (open) {
      setTitle(list.title)
      setError(null)
    }
  }, [open, list.title])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('List title is required.')
      return
    }
    setError(null)
    try {
      await updateList.mutateAsync({ id: list.id, title: trimmed })
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to rename list'))
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Rename list">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="edit-list-title" className="block text-sm font-medium text-slate-700">
            List title
          </label>
          <Input
            id="edit-list-title"
            autoFocus
            maxLength={60}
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
          <Button type="submit" disabled={updateList.isPending}>
            {updateList.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
