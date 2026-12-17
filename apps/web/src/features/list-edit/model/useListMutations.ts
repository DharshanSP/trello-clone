import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteListRecord, updateListRecord } from '@/entities/list'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useUpdateList(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      updateListRecord(id, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}

export function useDeleteList(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteListRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}
