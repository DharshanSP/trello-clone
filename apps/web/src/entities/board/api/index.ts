import { supabase } from '@/shared/api/supabase'
import type { Board } from '../model/types'

interface BoardRow {
  id: string
  owner_id: string
  title: string
  created_at: string
  updated_at: string
}

function mapBoard(row: BoardRow): Board {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function fetchBoards(): Promise<Board[]> {
  const { data, error } = await supabase
    .from('boards')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []).map((row) => mapBoard(row as BoardRow))
}

export async function fetchBoard(id: string): Promise<Board> {
  const { data, error } = await supabase
    .from('boards')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return mapBoard(data as BoardRow)
}

export async function insertBoard(input: {
  title: string
  ownerId: string
}): Promise<Board> {
  const { data, error } = await supabase
    .from('boards')
    .insert({ title: input.title, owner_id: input.ownerId })
    .select()
    .single()
  if (error) throw error
  return mapBoard(data as BoardRow)
}

export async function updateBoardRecord(
  id: string,
  patch: { title: string },
): Promise<Board> {
  const { data, error } = await supabase
    .from('boards')
    .update({ title: patch.title })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return mapBoard(data as BoardRow)
}

export async function deleteBoardRecord(id: string): Promise<void> {
  const { error } = await supabase.from('boards').delete().eq('id', id)
  if (error) throw error
}
