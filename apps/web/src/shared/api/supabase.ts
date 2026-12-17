import { createClient } from '@supabase/supabase-js'
import { env, isSupabaseConfigured } from '@/shared/config/env'

if (!isSupabaseConfigured) {
  console.error(
    '[config] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
      'Copy apps/web/.env.example to apps/web/.env and fill in your Supabase project credentials.',
  )
}

export const supabase = createClient(
  env.supabaseUrl || 'https://placeholder.supabase.co',
  env.supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)
