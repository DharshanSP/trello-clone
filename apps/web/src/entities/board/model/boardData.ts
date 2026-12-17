import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/lib/queryKeys'
import { fetchBoard } from '../api'
import { fetchLists } from '@/entities/list'
import { fetchCardsByListIds } from '@/entities/card'
import type { Board } from './types'
import type { BoardList } from '@/entities/list'
import type { Card } from '@/entities/card'

export interface BoardData {
  board: Board
  lists: BoardList[]
  cards: Card[]
}

export async function fetchBoardData(boardId: string): Promise<BoardData> {
  const [board, lists] = await Promise.all([
    fetchBoard(boardId),
    fetchLists(boardId),
  ])
  const cards = lists.length
    ? await fetchCardsByListIds(lists.map((list) => list.id))
    : []
  return { board, lists, cards }
}

export function useBoardData(boardId: string) {
  return useQuery({
    queryKey: queryKeys.boardData(boardId),
    queryFn: () => fetchBoardData(boardId),
    enabled: Boolean(boardId),
  })
}
