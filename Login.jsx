
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ticket, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, isAdmin } = useAuth() 

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/api/auth/login', {
        email: email.trim(),
        password,
      })

      const { access_token, user } = response.data

      if (!access_token) {
        throw new Error('The server did not return an access token.')
      }

     login(access_token, user)

navigate(user?.role === 'admin' ? '/admin' : '/', {
  replace: true})
    } catch (err) {
      const detail = err.response?.data?.detail

      setError(
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map(item => item.msg).join(', ')
            : err.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[85vh] items-center justify-center px-5 py-14">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#151829] p-8 shadow-2xl sm:p-10">

        <div className="flex justify-center">
          <div className="rounded-2xl bg-violet-600 p-3">
            <Ticket size={30} />
          </div>
        </div>

        <h1 className="mt-6 text-center text-3xl font-extrabold">
          Welcome back
        </h1>

        <p className="mt-2 text-center text-sm text-gray-400">
          Sign in to continue your experience.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
              <Mail size={18} className="text-gray-500" />

              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent py-4 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
              <Lock size={18} className="text-gray-500" />

              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent py-4 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <ArrowRight size={17} />}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-violet-400">
            Create account
          </Link>
        </p>

      </div>
    </main>
  )
}
