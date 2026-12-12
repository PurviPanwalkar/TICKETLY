import { useAuth } from '../context/AuthContext'
import { UserRound, Mail, ShieldCheck, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user } = useAuth()

  return (
    <main className="min-h-[85vh] bg-[#0b0d19] px-5 py-16 text-white">

      <div className="mx-auto max-w-4xl">

        <h1 className="text-3xl font-bold">
          My Profile
        </h1>

        <p className="mt-2 text-gray-400">
          Manage your TICKETLY account.
        </p>

        <div className="mt-10 rounded-3xl border border-white/10 bg-[#151829] p-8">

          <div className="flex flex-col items-center gap-5 sm:flex-row">

            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-violet-600 text-4xl font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                {user?.name || 'User'}
              </h2>

              <p className="mt-1 text-gray-400">
                {user?.email || 'Email not available'}
              </p>

              <span className="mt-3 inline-block rounded-full bg-violet-500/10 px-4 py-1 text-sm text-violet-400">
                {user?.role || 'Customer'}
              </span>
            </div>

          </div>

          <div className="mt-10 grid gap-5 border-t border-white/10 pt-8 sm:grid-cols-2">

            <div className="rounded-xl bg-[#0b0d19] p-5">
              <UserRound className="mb-3 text-violet-400" />
              <p className="text-sm text-gray-400">Full Name</p>
              <p className="mt-1 font-semibold">
                {user?.name || 'Not available'}
              </p>
            </div>

            <div className="rounded-xl bg-[#0b0d19] p-5">
              <Mail className="mb-3 text-violet-400" />
              <p className="text-sm text-gray-400">Email Address</p>
              <p className="mt-1 font-semibold break-all">
                {user?.email || 'Not available'}
              </p>
            </div>

            <div className="rounded-xl bg-[#0b0d19] p-5">
              <ShieldCheck className="mb-3 text-violet-400" />
              <p className="text-sm text-gray-400">Account Type</p>
              <p className="mt-1 font-semibold capitalize">
                {user?.role || 'Customer'}
              </p>
            </div>

            <div className="rounded-xl bg-[#0b0d19] p-5">
              <Ticket className="mb-3 text-violet-400" />
              <p className="text-sm text-gray-400">My Bookings</p>
              <Link
                to="/my-bookings"
                className="mt-1 inline-block font-semibold text-violet-400 hover:text-violet-300"
              >
                View My Bookings →
              </Link>
            </div>

          </div>

        </div>

      </div>

    </main>
  )
}