export const POSITION_STEP = 1000

export function positionBetween(
  before?: number | null,
  after?: number | null,
): number {
  if (before == null && after == null) return POSITION_STEP
  if (before == null) return (after as number) - POSITION_STEP
  if (after == null) return before + POSITION_STEP
  return (before + after) / 2
}

export function nextPosition(positions: number[]): number {
  if (positions.length === 0) return POSITION_STEP
  return Math.max(...positions) + POSITION_STEP
}

export function sortByPosition<T extends { position: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.position - b.position)
}
