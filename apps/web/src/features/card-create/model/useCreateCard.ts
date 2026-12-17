import { useMutation, useQueryClient } from '@tanstack/react-query'
import { insertCard } from '@/entities/card'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useCreateCard(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: {
      listId: string
      title: string
      position: number
    }) => insertCard(input),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}
