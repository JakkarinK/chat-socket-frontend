import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { GuestOnly, RequireAuth } from '@/components/auth/guards'
import { ChatIndexPage } from '@/pages/ChatIndexPage'
import { ChatLayout } from '@/pages/ChatLayout'
import { ChatRoomPage } from '@/pages/ChatRoomPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'

const router = createBrowserRouter([
  { index: true, element: <Navigate to="/chat" replace /> },
  {
    element: <GuestOnly />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: 'chat',
        element: <ChatLayout />,
        children: [
          { index: true, element: <ChatIndexPage /> },
          { path: ':roomId', element: <ChatRoomPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/chat" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
