import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/lib/queryKeys'
import { fetchBoards } from '../api'

export function useBoards() {
  return useQuery({
    queryKey: queryKeys.boards,
    queryFn: fetchBoards,
  })
}
