import { supabase } from '@/shared/api/supabase'
import type { Card } from '../model/types'

interface CardRow {
  id: string
  list_id: string
  title: string
  description: string | null
  position: number
  created_at: string
  updated_at: string
}

function mapCard(row: CardRow): Card {
  return {
    id: row.id,
    listId: row.list_id,
    title: row.title,
    description: row.description,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function fetchCardsByListIds(listIds: string[]): Promise<Card[]> {
  if (listIds.length === 0) return []
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .in('list_id', listIds)
    .order('position', { ascending: true })
  if (error) throw error
  return (data ?? []).map((row) => mapCard(row as CardRow))
}

export async function insertCard(input: {
  listId: string
  title: string
  description?: string | null
  position: number
}): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .insert({
      list_id: input.listId,
      title: input.title,
      description: input.description ?? null,
      position: input.position,
    })
    .select()
    .single()
  if (error) throw error
  return mapCard(data as CardRow)
}

export interface CardPatch {
  title?: string
  description?: string | null
  listId?: string
  position?: number
}

export async function updateCardRecord(
  id: string,
  patch: CardPatch,
): Promise<Card> {
  const payload: Record<string, unknown> = {}
  if (patch.title !== undefined) payload.title = patch.title
  if (patch.description !== undefined) payload.description = patch.description
  if (patch.listId !== undefined) payload.list_id = patch.listId
  if (patch.position !== undefined) payload.position = patch.position

  const { data, error } = await supabase
    .from('cards')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return mapCard(data as CardRow)
}

export async function deleteCardRecord(id: string): Promise<void> {
  const { error } = await supabase.from('cards').delete().eq('id', id)
  if (error) throw error
}
