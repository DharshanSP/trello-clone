import { useEffect, useRef, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Pencil } from 'lucide-react'
import type { Card } from '@/entities/card'
import { CardEditorDialog } from '@/features/card-edit'
import { cn } from '@/shared/lib/cn'

interface SortableCardProps {
  card: Card
  boardId: string
}

export function SortableCard({ card, boardId }: SortableCardProps) {
  const [open, setOpen] = useState(false)
  const wasDragging = useRef(false)
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { listId: card.listId } })

  useEffect(() => {
    if (isDragging) {
      wasDragging.current = true
    } else if (wasDragging.current) {
      const timeout = setTimeout(() => {
        wasDragging.current = false
      }, 0)
      return () => clearTimeout(timeout)
    }
  }, [isDragging])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        role="button"
        tabIndex={0}
        onClick={() => {
          if (!wasDragging.current) setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            setOpen(true)
          }
        }}
        className={cn(
          'group cursor-grab touch-none rounded-lg bg-white px-3 py-2.5 text-sm text-slate-800 shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-card-hover active:cursor-grabbing',
          isDragging && 'z-10 opacity-60',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="whitespace-pre-wrap break-words font-medium">
            {card.title}
          </p>
          <Pencil className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        {card.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {card.description}
          </p>
        )}
      </div>

      <CardEditorDialog
        open={open}
        onClose={() => setOpen(false)}
        boardId={boardId}
        card={card}
      />
    </>
  )
}
