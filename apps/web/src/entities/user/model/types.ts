import type { User as SupabaseUser } from '@supabase/supabase-js'

export interface AppUser {
  id: string
  email: string
  displayName: string | null
}

export function toAppUser(
  user: SupabaseUser | null | undefined,
): AppUser | null {
  if (!user) return null
  const metadataName = user.user_metadata?.display_name
  return {
    id: user.id,
    email: user.email ?? '',
    displayName:
      typeof metadataName === 'string' && metadataName.trim()
        ? metadataName.trim()
        : null,
  }
}
