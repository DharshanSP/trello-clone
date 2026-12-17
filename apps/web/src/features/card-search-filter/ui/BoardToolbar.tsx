import { Search, X } from 'lucide-react'
import type { BoardList } from '@/entities/list'
import { Button, Input } from '@/shared/ui'
import { useCardFilterStore } from '../model/store'

export function BoardToolbar({ lists }: { lists: BoardList[] }) {
  const query = useCardFilterStore((state) => state.query)
  const listId = useCardFilterStore((state) => state.listId)
  const setQuery = useCardFilterStore((state) => state.setQuery)
  const setListId = useCardFilterStore((state) => state.setListId)
  const reset = useCardFilterStore((state) => state.reset)

  const hasFilters = Boolean(query.trim() || listId)

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative w-full sm:w-64">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search cards…"
          aria-label="Search cards"
          className="pl-9"
        />
      </div>

      <select
        value={listId ?? ''}
        onChange={(event) => setListId(event.target.value || null)}
        aria-label="Filter by list"
        className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        <option value="">All lists</option>
        {lists.map((list) => (
          <option key={list.id} value={list.id}>
            {list.title}
          </option>
        ))}
      </select>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={reset}
          className="self-start sm:self-auto"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  )
}
