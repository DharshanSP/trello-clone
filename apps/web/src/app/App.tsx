import { AppProviders } from './providers/AppProviders'
import { AppRouter } from './router/AppRouter'
import { ConfigNotice } from './ui/ConfigNotice'
import { isSupabaseConfigured } from '@/shared/config/env'

export function App() {
  if (!isSupabaseConfigured) {
    return <ConfigNotice />
  }

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  )
}
