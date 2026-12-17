import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui'
import type { BoardList } from '@/entities/list'
import { EditListDialog } from './EditListDialog'
import { DeleteListDialog } from './DeleteListDialog'

interface ListActionsProps {
  boardId: string
  list: BoardList
}

export function ListActions({ boardId, list }: ListActionsProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <div className="flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setEditOpen(true)}
          aria-label={`Rename list ${list.title}`}
          title="Rename list"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDeleteOpen(true)}
          aria-label={`Delete list ${list.title}`}
          title="Delete list"
          className="hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <EditListDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        boardId={boardId}
        list={list}
      />
      <DeleteListDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        boardId={boardId}
        list={list}
      />
    </>
  )
}
