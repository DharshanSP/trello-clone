import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteBoardRecord, updateBoardRecord } from '@/entities/board'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useUpdateBoard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      updateBoardRecord(id, { title }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards })
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(variables.id),
      })
    },
  })
}

export function useDeleteBoard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteBoardRecord(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards })
      queryClient.removeQueries({ queryKey: queryKeys.boardData(id) })
    },
  })
}
