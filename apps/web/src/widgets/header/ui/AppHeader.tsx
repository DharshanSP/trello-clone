import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LayoutGrid, LogOut } from 'lucide-react'
import { useAuth } from '@/entities/user'
import { signOutUser } from '@/features/auth'
import { Button } from '@/shared/ui'

interface AppHeaderProps {
  title?: ReactNode
  backTo?: string
  actions?: ReactNode
}

export function AppHeader({ title, backTo, actions }: AppHeaderProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOutUser()
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6">
        {backTo && (
          <Link
            to={backTo}
            aria-label="Back"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        )}

        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 font-semibold text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <LayoutGrid className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">Trello Clone</span>
        </Link>

        {title ? (
          <div className="min-w-0 flex-1 truncate px-1 text-sm font-medium text-slate-700 sm:text-base">
            {title}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {actions}

          {user && (
            <>
              <span className="hidden max-w-[160px] truncate text-sm text-slate-500 md:block">
                {user.displayName ?? user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
