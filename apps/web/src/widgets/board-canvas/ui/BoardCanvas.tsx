import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import type { BoardList } from '@/entities/list'
import type { Card } from '@/entities/card'
import { nextPosition, sortByPosition } from '@/shared/lib/position'
import { resolveDrop, useMoveCard } from '@/features/card-move'
import {
  matchesCardFilter,
  useCardFilterStore,
} from '@/features/card-search-filter'
import { AddListForm } from '@/features/list-create'
import { BoardColumn } from './BoardColumn'

interface BoardCanvasProps {
  boardId: string
  lists: BoardList[]
  cards: Card[]
}

export function BoardCanvas({ boardId, lists, cards }: BoardCanvasProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const moveCard = useMoveCard(boardId)
  const query = useCardFilterStore((state) => state.query)
  const filterListId = useCardFilterStore((state) => state.listId)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const sortedLists = sortByPosition(lists)
  const activeCard = activeId
    ? (cards.find((card) => card.id === activeId) ?? null)
    : null

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    if (!over || active.id === over.id) return

    const resolution = resolveDrop(
      cards,
      String(active.id),
      String(over.id),
    )
    if (!resolution) return

    moveCard.mutate({
      cardId: String(active.id),
      listId: resolution.listId,
      position: resolution.position,
    })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="scrollbar-thin flex min-h-0 flex-1 items-start gap-3 overflow-x-auto px-3 pb-4 pt-4 sm:px-4">
        {sortedLists.map((list) => {
          const allInList = cards.filter((card) => card.listId === list.id)
          const visible = sortByPosition(
            allInList.filter((card) =>
              matchesCardFilter(card, query, filterListId),
            ),
          )
          return (
            <BoardColumn
              key={list.id}
              boardId={boardId}
              list={list}
              cards={visible}
              nextCardPosition={nextPosition(
                allInList.map((card) => card.position),
              )}
            />
          )
        })}

        <div className="w-full shrink-0 sm:w-72">
          <AddListForm
            boardId={boardId}
            nextPosition={nextPosition(lists.map((list) => list.position))}
          />
        </div>
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="w-64 rotate-2 rounded-lg bg-white px-3 py-2.5 text-sm font-medium text-slate-800 shadow-card-hover ring-2 ring-blue-500">
            {activeCard.title}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
