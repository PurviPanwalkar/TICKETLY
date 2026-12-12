import { useEffect, useState } from 'react'
import {
  Ticket,
  CalendarDays,
  MapPin,
  Clock,
  XCircle,
  CheckCircle,
  Loader2,
  RefreshCw
} from 'lucide-react'

import api from '../services/api'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(null)

  async function fetchBookings() {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/api/bookings/me')
      setBookings(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load your bookings.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmed) return

    setCancelling(bookingId)

    try {
      await api.post(
        `/api/bookings/${bookingId}/cancel`
      )

      await fetchBookings()

      alert('Booking cancelled successfully!')
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        'Unable to cancel booking.'
      )
    } finally {
      setCancelling(null)
    }
  }

  function formatDate(value) {
    if (!value) return 'Not available'

    return new Date(value).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    )
  }

  function formatTime(value) {
    if (!value) return ''

    return new Date(value).toLocaleTimeString(
      'en-IN',
      {
        hour: '2-digit',
        minute: '2-digit'
      }
    )
  }

 function getEventName(booking) {
  return booking.event_name || 'Event'
}

function getVenue(booking) {
  return booking.event_venue || 'Venue unavailable'
}

function getEventDate(booking) {
  return booking.event_starts_at
}

  const confirmedCount = bookings.filter(
    b => b.status?.toLowerCase() === 'confirmed'
  ).length

  return (
    <main className="min-h-screen bg-[#0b0d19] px-5 py-14 text-white">

      <div className="mx-auto max-w-6xl">

        {/* Header */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
              YOUR EXPERIENCES
            </p>

            <h1 className="mt-3 text-4xl font-extrabold">
              My Bookings<span className="text-violet-400">.</span>
            </h1>

            <p className="mt-3 text-gray-400">
              Manage your tickets and upcoming experiences.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm hover:bg-white/5"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {/* Statistics */}

        <div className="mt-10 grid gap-5 sm:grid-cols-2">

          <div className="rounded-2xl border border-white/10 bg-[#151829] p-6">

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Total Bookings
              </p>

              <Ticket className="text-violet-400" />
            </div>

            <h2 className="mt-4 text-4xl font-bold">
              {bookings.length}
            </h2>

          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151829] p-6">

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Confirmed Bookings
              </p>

              <CheckCircle className="text-green-400" />
            </div>

            <h2 className="mt-4 text-4xl font-bold">
              {confirmedCount}
            </h2>

          </div>

        </div>

        {/* Booking List */}

        <div className="mt-12">

          <h2 className="text-2xl font-bold">
            Booking History
          </h2>

          {loading ? (

            <div className="flex justify-center py-24">
              <Loader2
                className="animate-spin text-violet-400"
                size={35}
              />
            </div>

          ) : error ? (

            <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">

              <p className="text-red-400">{error}</p>

              <button
                onClick={fetchBookings}
                className="mt-4 rounded-xl bg-violet-600 px-5 py-2"
              >
                Try Again
              </button>

            </div>

          ) : bookings.length === 0 ? (

            <div className="mt-8 rounded-3xl border border-white/10 bg-[#151829] px-6 py-20 text-center">

              <Ticket
                size={50}
                className="mx-auto text-violet-400"
              />

              <h3 className="mt-6 text-xl font-bold">
                No bookings yet
              </h3>

              <p className="mt-2 text-gray-400">
                Your booked events will appear here.
              </p>

              <a
                href="/explore"
                className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 font-bold"
              >
                Explore Events
              </a>

            </div>

          ) : (

            <div className="mt-7 space-y-6">

              {bookings.map(booking => {

                const eventDate = getEventDate(booking)

                const status =
                  booking.status?.toLowerCase()

                const canCancel =
                  status === 'confirmed' &&
                  eventDate &&
                  new Date(eventDate) > new Date()

                return (

                  <div
                    key={booking.id}
                    className="overflow-hidden rounded-3xl border border-white/10 bg-[#151829]"
                  >

                    <div className="p-6 md:p-8">

                      <div className="flex flex-col justify-between gap-5 md:flex-row">

                        <div className="flex gap-4">

                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10">
                            <Ticket
                              size={27}
                              className="text-violet-400"
                            />
                          </div>

                          <div>

                            <h3 className="text-xl font-bold">
                              {getEventName(booking)}
                            </h3>

                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                              <MapPin size={15} />
                              {getVenue(booking)}
                            </p>

                          </div>

                        </div>

                        <div>

                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold capitalize ${
                              status === 'confirmed'
                                ? 'bg-green-500/10 text-green-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}
                          >
                            {status === 'confirmed'
                              ? <CheckCircle size={14} />
                              : <XCircle size={14} />
                            }

                            {booking.status}
                          </span>

                        </div>

                      </div>

                      <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-7 md:grid-cols-4">

                        <div>
                          <CalendarDays
                            size={18}
                            className="mb-2 text-violet-400"
                          />

                          <p className="text-xs text-gray-500">
                            Event Date
                          </p>

                          <p className="mt-1 text-sm font-semibold">
                            {formatDate(eventDate)}
                          </p>

                        </div>

                        <div>
                          <Clock
                            size={18}
                            className="mb-2 text-violet-400"
                          />

                          <p className="text-xs text-gray-500">
                            Booking Date
                          </p>

                          <p className="mt-1 text-sm font-semibold">
                            {formatDate(booking.booked_at)}
                          </p>

                        </div>

                        <div>
                          <Ticket
                            size={18}
                            className="mb-2 text-violet-400"
                          />

                          <p className="text-xs text-gray-500">
                            Tickets
                          </p>

                          <p className="mt-1 text-sm font-semibold">
                            {booking.tickets}
                          </p>

                        </div>

                        <div>
                          <CheckCircle
                            size={18}
                            className="mb-2 text-violet-400"
                          />

                          <p className="text-xs text-gray-500">
                            Total Amount
                          </p>

                          <p className="mt-1 text-lg font-bold text-violet-400">
                            ₹{Number(booking.total_price).toLocaleString('en-IN')}
                          </p>

                        </div>

                      </div>

                      {canCancel && (

                        <div className="mt-7 flex justify-end border-t border-white/10 pt-6">

                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancelling === booking.id}
                            className="flex items-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                          >

                            {cancelling === booking.id ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <XCircle size={17} />
                            )}

                            Cancel Booking

                          </button>

                        </div>

                      )}

                    </div>

                  </div>

                )

              })}

            </div>

          )}

        </div>

      </div>

    </main>
  )
}