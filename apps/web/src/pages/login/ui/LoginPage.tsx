import { Navigate } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'
import { useAuth } from '@/entities/user'
import { LoginForm } from '@/features/auth'

export function LoginPage() {
  const { user, loading } = useAuth()
  if (!loading && user) return <Navigate to="/" replace />

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to your boards
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
