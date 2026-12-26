import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { HOME } from '../routes/roles'

const input =
  'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/20'

export default function Login() {
  const { user, login } = useAuthStore()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  if (user) return <Navigate to={HOME[user.role]} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { email, password } = Object.fromEntries(new FormData(e.target))
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-gray-50 text-gray-900 md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-teal-800 p-12 text-white md:flex">
        <Link to="/" className="text-xl font-bold">PG CRM</Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Every room, bed and rent in one place</h2>
          <p className="mt-4 text-teal-100">Run your paying guest accommodation with less paperwork.</p>
        </div>
        <div className="flex gap-2" aria-hidden="true">
          {[1, 1, 1, 0, 1, 1, 0, 1].map((taken, i) => (
            <span key={i} className={`size-6 rounded border-2 border-teal-200 ${taken ? 'bg-teal-200' : ''}`} />
          ))}
        </div>
      </section>

      <section className="grid place-items-center px-5 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-8 shadow-xl">
          <div>
            <h1 className="text-3xl font-bold">Welcome back</h1>
            <p className="mt-1 text-gray-500">Log in to your account</p>
          </div>

          <label className="block space-y-1 text-sm font-medium">
            Email
            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required className={input} />
          </label>

          <div className="space-y-1 text-sm font-medium">
            <div className="flex justify-between">
              <label htmlFor="password">Password</label>
              <button type="button" onClick={() => setShow(!show)} className="text-teal-700">
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
            <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required className={input} />
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button disabled={loading} className="w-full rounded-lg bg-teal-700 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
      </section>
    </main>
  )
}