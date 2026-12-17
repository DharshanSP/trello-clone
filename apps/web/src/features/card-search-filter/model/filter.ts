import type { Card } from '@/entities/card'

export function matchesCardFilter(
  card: Card,
  query: string,
  listId: string | null,
): boolean {
  if (listId && card.listId !== listId) return false
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return (
    card.title.toLowerCase().includes(needle) ||
    (card.description ?? '').toLowerCase().includes(needle)
  )
}
