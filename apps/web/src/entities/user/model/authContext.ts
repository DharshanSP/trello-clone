import { createContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AppUser } from './types'

export interface AuthContextValue {
  session: Session | null
  user: AppUser | null
  loading: boolean
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  loading: true,
})
