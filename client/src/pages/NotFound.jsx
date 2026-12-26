import { Link } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { HOME } from '../routes/roles'

export default function NotFound() {
  const user = useAuthStore((s) => s.user)

  return (
    <main className="grid min-h-screen place-content-center justify-items-center gap-4 px-5 text-center">
      <p className="text-7xl font-bold text-teal-700 dark:text-teal-300">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p>Check the address, or go back to where you started.</p>
      <Link
        to={user ? HOME[user.role] : '/'}
        className="rounded-md bg-teal-700 px-6 py-3 text-white hover:bg-teal-800"
      >
        {user ? 'Go to dashboard' : 'Go to home'}
      </Link>
    </main>
  )
}