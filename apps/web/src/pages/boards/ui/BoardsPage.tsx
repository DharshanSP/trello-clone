import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '@/entities/user'
import { useBoards } from '@/entities/board'
import { AppHeader } from '@/widgets/header'
import { BoardsGrid } from '@/widgets/boards-grid'
import { CreateBoardDialog } from '@/features/board-create'
import { Button, Spinner } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'

export function BoardsPage() {
  const { user } = useAuth()
  const { data: boards, isLoading, error } = useBoards()
  const [createOpen, setCreateOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your boards</h1>
            <p className="mt-1 text-sm text-slate-500">
              Organize projects into boards, lists and cards.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create board
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-8 w-8" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            {getErrorMessage(error, 'Unable to load boards.')}
          </div>
        ) : boards && boards.length > 0 ? (
          <BoardsGrid boards={boards} />
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Plus className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              No boards yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Create your first board to start adding lists and cards.
            </p>
            <Button className="mt-5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create your first board
            </Button>
          </div>
        )}
      </main>

      {user && (
        <CreateBoardDialog
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          ownerId={user.id}
        />
      )}
    </div>
  )
}
