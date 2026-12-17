import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { BoardList } from '@/entities/list'
import type { Card } from '@/entities/card'
import { ListActions } from '@/features/list-edit'
import { AddCardForm } from '@/features/card-create'
import { LIST_DROPPABLE_PREFIX } from '@/features/card-move'
import { cn } from '@/shared/lib/cn'
import { SortableCard } from './SortableCard'

interface BoardColumnProps {
  boardId: string
  list: BoardList
  cards: Card[]
  nextCardPosition: number
}

export function BoardColumn({
  boardId,
  list,
  cards,
  nextCardPosition,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${LIST_DROPPABLE_PREFIX}${list.id}`,
  })

  return (
    <section className="flex max-h-full w-72 shrink-0 flex-col rounded-xl bg-column p-2 shadow-card">
      <header className="flex items-center justify-between gap-2 px-1 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-slate-700">
            {list.title}
          </h3>
          <span className="rounded-full bg-slate-300/70 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
            {cards.length}
          </span>
        </div>
        <ListActions boardId={boardId} list={list} />
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[8px] flex-1 flex-col gap-2 overflow-y-auto px-0.5 pb-1 transition-colors',
          isOver && 'rounded-lg bg-blue-100/60',
        )}
      >
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} boardId={boardId} />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <p className="px-1 py-2 text-xs text-slate-500">Drop cards here</p>
        )}
      </div>

      <div className="mt-1 px-0.5 pt-1">
        <AddCardForm
          boardId={boardId}
          listId={list.id}
          nextPosition={nextCardPosition}
        />
      </div>
    </section>
  )
}
