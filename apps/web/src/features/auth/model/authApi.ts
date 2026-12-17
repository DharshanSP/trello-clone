import { supabase } from '@/shared/api/supabase'

export async function signUpWithEmail(input: {
  email: string
  password: string
  displayName: string
}) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { display_name: input.displayName } },
  })
  if (error) throw error
  return data
}

export async function signInWithEmail(input: {
  email: string
  password: string
}) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  })
  if (error) throw error
  return data
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
