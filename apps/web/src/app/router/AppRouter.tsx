import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from '@/pages/login'
import { SignupPage } from '@/pages/signup'
import { BoardsPage } from '@/pages/boards'
import { BoardPage } from '@/pages/board'
import { NotFoundPage } from '@/pages/not-found'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<BoardsPage />} />
          <Route path="/board/:boardId" element={<BoardPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
