import { useMutation, useQueryClient } from '@tanstack/react-query'
import { insertList } from '@/entities/list'
import { queryKeys } from '@/shared/lib/queryKeys'

export function useCreateList(boardId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { title: string; position: number }) =>
      insertList({ boardId, ...input }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boardData(boardId),
      })
    },
  })
}
