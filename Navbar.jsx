import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Ticket,
  Search,
  UserRound,
  LogOut
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout, loading, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d19]/90 backdrop-blur-xl">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-violet-600 p-2">
            <Ticket size={22} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight">
            TICKETLY<span className="text-violet-400">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-gray-400 md:flex">

          <NavLink to="/" className="hover:text-white">
            Home
          </NavLink>

          <NavLink to="/explore" className="hover:text-white">
            Explore Events
          </NavLink>

          {/* Admin Dashboard - visible only to admins */}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `transition-colors ${
                  isActive
                    ? 'text-purple-400'
                    : 'text-gray-300 hover:text-white'
                }`
              }
            >
              Admin Dashboard
            </NavLink>
          )}

          <a href="/#about" className="hover:text-white">
            About
          </a>

        </div>

        <div className="flex items-center gap-3">

          <Link
            to="/explore"
            className="rounded-xl border border-white/10 p-2.5 hover:bg-white/10"
            aria-label="Search events"
          >
            <Search size={19} />
          </Link>

          {!loading && (
            isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-300 hover:bg-white/10"
                >
                  <UserRound size={18} />
                  <span className="hidden sm:inline">
                    {user?.name || 'Profile'}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-400 hover:bg-red-500/20"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10"
                >
                  <UserRound size={17} />
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold hover:bg-violet-500"
                >
                  Get Started
                </Link>
              </>
            )
          )}

        </div>

      </div>
    </nav>
  )
}