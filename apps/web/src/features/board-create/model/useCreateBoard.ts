import { useMutation, useQueryClient } from '@tanstack/react-query'
import { insertBoard } from '@/entities/board'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useCreateBoard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { title: string; ownerId: string }) =>
      insertBoard(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards })
    },
  })
}
