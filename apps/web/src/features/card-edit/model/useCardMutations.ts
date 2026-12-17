import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteCardRecord, updateCardRecord } from '@/entities/card'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useUpdateCard(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      title,
      description,
    }: {
      id: string
      title?: string
      description?: string | null
    }) => updateCardRecord(id, { title, description }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}

export function useDeleteCard(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCardRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}
