import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { useBoardData } from '@/entities/board'
import { AppHeader } from '@/widgets/header'
import { BoardCanvas } from '@/widgets/board-canvas'
import { BoardToolbar, useCardFilterStore } from '@/features/card-search-filter'
import { EditBoardDialog } from '@/features/board-edit'
import { Button, FullPageSpinner } from '@/shared/ui'
import { getErrorMessage } from '@/shared/lib/errors'

export function BoardPage() {
  const { boardId = '' } = useParams()
  const { data, isLoading, error } = useBoardData(boardId)
  const resetFilter = useCardFilterStore((state) => state.reset)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    resetFilter()
  }, [boardId, resetFilter])

  if (isLoading) return <FullPageSpinner />

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-100">
        <AppHeader backTo="/" />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Board not found
          </h1>
          <p className="max-w-md text-sm text-slate-500">
            {getErrorMessage(
              error,
              'This board does not exist or you do not have access to it.',
            )}
          </p>
          <Link
            to="/"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Back to boards
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-board">
      <AppHeader
        backTo="/"
        title={data.board.title}
        actions={
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSettingsOpen(true)}
            aria-label="Board settings"
            title="Board settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        }
      />

      <div className="border-b border-slate-200 bg-white px-3 py-2 sm:px-4">
        <div className="mx-auto max-w-7xl">
          <BoardToolbar lists={data.lists} />
        </div>
      </div>

      <BoardCanvas
        boardId={data.board.id}
        lists={data.lists}
        cards={data.cards}
      />

      <EditBoardDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        board={data.board}
      />
    </div>
  )
}
