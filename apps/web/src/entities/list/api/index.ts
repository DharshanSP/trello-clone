import { supabase } from '@/shared/api/supabase'
import type { BoardList } from '../model/types'

interface ListRow {
  id: string
  board_id: string
  title: string
  position: number
  created_at: string
}

function mapList(row: ListRow): BoardList {
  return {
    id: row.id,
    boardId: row.board_id,
    title: row.title,
    position: row.position,
    createdAt: row.created_at,
  }
}

export async function fetchLists(boardId: string): Promise<BoardList[]> {
  const { data, error } = await supabase
    .from('lists')
    .select('*')
    .eq('board_id', boardId)
    .order('position', { ascending: true })
  if (error) throw error
  return (data ?? []).map((row) => mapList(row as ListRow))
}

export async function insertList(input: {
  boardId: string
  title: string
  position: number
}): Promise<BoardList> {
  const { data, error } = await supabase
    .from('lists')
    .insert({
      board_id: input.boardId,
      title: input.title,
      position: input.position,
    })
    .select()
    .single()
  if (error) throw error
  return mapList(data as ListRow)
}

export async function updateListRecord(
  id: string,
  patch: { title?: string; position?: number },
): Promise<BoardList> {
  const payload: Record<string, unknown> = {}
  if (patch.title !== undefined) payload.title = patch.title
  if (patch.position !== undefined) payload.position = patch.position

  const { data, error } = await supabase
    .from('lists')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return mapList(data as ListRow)
}

export async function deleteListRecord(id: string): Promise<void> {
  const { error } = await supabase.from('lists').delete().eq('id', id)
  if (error) throw error
}
