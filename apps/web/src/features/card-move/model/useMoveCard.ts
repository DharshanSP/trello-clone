import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateCardRecord } from '@/entities/card'
import type { BoardData } from '@/entities/board'
import { queryKeys } from '@/shared/lib/queryKeys'

export interface MoveCardInput {
  cardId: string
  listId: string
  position: number
}

export function useMoveCard(boardId: string) {
  const queryClient = useQueryClient()
  const key = queryKeys.boardData(boardId)

  return useMutation({
    mutationFn: (input: MoveCardInput) =>
      updateCardRecord(input.cardId, {
        listId: input.listId,
        position: input.position,
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<BoardData>(key)

      if (previous) {
        queryClient.setQueryData<BoardData>(key, {
          ...previous,
          cards: previous.cards.map((card) =>
            card.id === input.cardId
              ? { ...card, listId: input.listId, position: input.position }
              : card,
          ),
        })
      }

      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(key, context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key })
    },
  })
}
