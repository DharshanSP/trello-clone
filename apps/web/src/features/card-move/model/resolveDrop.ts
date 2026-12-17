import type { Card } from '@/entities/card'
import { POSITION_STEP, positionBetween } from '@/shared/lib/position'

export const LIST_DROPPABLE_PREFIX = 'list:'

export interface DropResolution {
  listId: string
  position: number
}

export function resolveDrop(
  cards: Card[],
  activeId: string,
  overId: string,
): DropResolution | null {
  const activeCard = cards.find((card) => card.id === activeId)
  if (!activeCard) return null

  const overIsList = overId.startsWith(LIST_DROPPABLE_PREFIX)
  const overCard = overIsList
    ? undefined
    : cards.find((card) => card.id === overId)

  const targetListId = overIsList
    ? overId.slice(LIST_DROPPABLE_PREFIX.length)
    : overCard?.listId

  if (!targetListId) return null

  const targetCards = cards
    .filter((card) => card.listId === targetListId && card.id !== activeId)
    .sort((a, b) => a.position - b.position)

  if (overIsList) {
    const last = targetCards[targetCards.length - 1]
    return {
      listId: targetListId,
      position: last ? last.position + POSITION_STEP : POSITION_STEP,
    }
  }

  if (!overCard) return null

  const overIndex = targetCards.findIndex((card) => card.id === overCard.id)
  if (overIndex === -1) {
    const last = targetCards[targetCards.length - 1]
    return {
      listId: targetListId,
      position: last ? last.position + POSITION_STEP : POSITION_STEP,
    }
  }

  const movingDownInSameList =
    activeCard.listId === targetListId && activeCard.position < overCard.position
  const insertIndex = movingDownInSameList ? overIndex + 1 : overIndex
  const before = targetCards[insertIndex - 1]?.position
  const after = targetCards[insertIndex]?.position

  return {
    listId: targetListId,
    position: positionBetween(before, after),
  }
}
