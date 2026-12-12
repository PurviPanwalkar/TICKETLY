import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ticket, User, Mail, Lock, ArrowRight } from 'lucide-react'
import api from '../services/api'

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      await api.post('/api/auth/register', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password
      })

      // Registration successful - redirect to login
      navigate('/login', {
        replace: true
      })

    } catch (err) {
      const detail = err.response?.data?.detail

      setError(
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map(item => item.msg).join(', ')
            : err.message || 'Registration failed. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[85vh] items-center justify-center px-5 py-14">

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#151829] p-8 sm:p-10">

        <div className="flex justify-center">
          <div className="rounded-2xl bg-violet-600 p-3">
            <Ticket size={30} />
          </div>
        </div>

        <h1 className="mt-6 text-center text-3xl font-extrabold">
          Join TICKETLY
        </h1>

        <p className="mt-2 text-center text-sm text-gray-400">
          Create your account and start exploring.
        </p>

        <form onSubmit={handleSubmit} className="mt-9 space-y-5">

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full name
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
              <User size={18} className="text-gray-500" />

              <input
                required
                name="name"
                type="text"
                value={form.name}
                onChange={update}
                placeholder="Your full name"
                autoComplete="name"
                className="w-full bg-transparent py-4 text-sm outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
              <Mail size={18} className="text-gray-500" />

              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-transparent py-4 text-sm outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
              <Lock size={18} className="text-gray-500" />

              <input
                required
                minLength={8}
                type="password"
                name="password"
                value={form.password}
                onChange={update}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                className="w-full bg-transparent py-4 text-sm outline-none"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}

            {!loading && <ArrowRight size={17} />}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-gray-400">
          Already have an account?{' '}

          <Link
            to="/login"
            className="font-bold text-violet-400"
          >
            Sign in
          </Link>
        </p>

      </div>
    </main>
  )
}