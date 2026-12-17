import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import type { Board } from '@/entities/board'
import { EditBoardDialog } from '@/features/board-edit'
import { Button } from '@/shared/ui'
import { formatDate } from '@/shared/lib/format'

function BoardCard({ board }: { board: Board }) {
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="flex h-28 flex-col rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 p-4 text-white shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(`/board/${board.id}`)}
          className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:underline"
          aria-label={`Open board ${board.title}`}
        >
          <h3 className="truncate text-base font-semibold">{board.title}</h3>
        </button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setEditOpen(true)}
          className="-mr-1 -mt-1 text-white hover:bg-white/20"
          aria-label={`Edit board ${board.title}`}
          title="Board settings"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </div>

      <button
        type="button"
        onClick={() => navigate(`/board/${board.id}`)}
        className="mt-auto self-start text-left text-xs text-white/80 underline-offset-2 hover:underline"
      >
        Updated {formatDate(board.updatedAt)}
      </button>

      <EditBoardDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        board={board}
      />
    </div>
  )
}

export function BoardsGrid({ boards }: { boards: Board[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {boards.map((board) => (
        <BoardCard key={board.id} board={board} />
      ))}
    </div>
  )
}
