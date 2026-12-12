import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Search,
  MapPin,
  CalendarDays,
  Ticket,
  SlidersHorizontal,
  Loader2,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

import api from '../services/api'

const fallbackImage =
  'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900&q=85'

const categoryImages = {
  Music: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900&q=85',
  Technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=85',
  Arts: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=900&q=85',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900&q=85',
  Comedy: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=900&q=85',
  Food: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900&q=85'
}

function getEventImage(event) {
  if (!event.image_url) {
    return categoryImages[event.category] || fallbackImage
  }

  if (
    event.image_url.startsWith('http://') ||
    event.image_url.startsWith('https://')
  ) {
    return event.image_url
  }

  const baseURL = (api.defaults.baseURL || '').replace(/\/$/, '')
  const imagePath = event.image_url.startsWith('/')
    ? event.image_url
    : `/${event.image_url}`

  return `${baseURL}${imagePath}`
}

export default function Explore() {
  const navigate = useNavigate()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [venue, setVenue] = useState('')
  const [category, setCategory] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('recommended')

  // Booking
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [booking, setBooking] = useState(false)
  const [message, setMessage] = useState('')

  async function fetchEvents() {
    setLoading(true)
    setError('')

    try {
      const params = {}

      if (search.trim()) params.name = search.trim()
      if (venue.trim()) params.venue = venue.trim()
      if (category) params.category = category
      if (dateFrom) params.date_from = dateFrom
      if (dateTo) params.date_to = dateTo
      if (minPrice !== '') params.min_price = minPrice
      if (maxPrice !== '') params.max_price = maxPrice

      const response = await api.get('/api/events/search', {
        params
      })

      setEvents(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load events. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(fetchEvents, 350)

    return () => clearTimeout(timer)
  }, [
    search,
    venue,
    category,
    dateFrom,
    dateTo,
    minPrice,
    maxPrice
  ])

  const sortedEvents = [...events].sort((a, b) => {
    if (sort === 'low') {
      return Number(a.ticket_price) - Number(b.ticket_price)
    }

    if (sort === 'high') {
      return Number(b.ticket_price) - Number(a.ticket_price)
    }

    return new Date(a.starts_at) - new Date(b.starts_at)
  })

  function resetFilters() {
    setSearch('')
    setVenue('')
    setCategory('')
    setDateFrom('')
    setDateTo('')
    setMinPrice('')
    setMaxPrice('')
    setSort('recommended')
  }

  function openBooking(event) {
    if (!localStorage.getItem('ticketly_token')) {
      navigate('/login')
      return
    }

    setSelectedEvent(event)
    setQuantity(1)
    setMessage('')
  }

  async function confirmBooking() {
    if (!selectedEvent) return

    if (!Number.isInteger(quantity) || quantity < 1) {
      setMessage('Please select at least one ticket.')
      return
    }

    if (quantity > selectedEvent.seats_available) {
      setMessage('Not enough tickets available.')
      return
    }

    setBooking(true)
    setMessage('')

    try {
      await api.post(
        `/api/events/${selectedEvent.id}/book`,
        {
          tickets: quantity
        }
      )

      setSelectedEvent(null)

      await fetchEvents()

      alert('Your tickets have been booked successfully!')

      navigate('/my-bookings')
    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
        'Booking failed. Please try again.'
      )
    } finally {
      setBooking(false)
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  function isUpcoming(date) {
    return new Date(date) > new Date()
  }

  return (
    <main className="min-h-screen bg-[#0b0d19] px-5 py-14 text-white">

      <div className="mx-auto max-w-7xl">

        {/* Header */}

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
            YOUR CITY. YOUR EXPERIENCES.
          </p>

          <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
            Explore <span className="text-violet-400">events.</span>
          </h1>

          <p className="mt-4 text-gray-400">
            Discover events and book your next unforgettable experience.
          </p>
        </div>

        {/* Search and Filters */}

        <div className="mt-10 rounded-3xl border border-white/10 bg-[#151829] p-6">

          <div className="mb-6 flex items-center gap-2">
            <SlidersHorizontal className="text-violet-400" />
            <h2 className="font-bold">Find your experience</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3">
              <Search size={18} className="text-gray-500" />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search event name..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3">
              <MapPin size={18} className="text-gray-500" />

              <input
                value={venue}
                onChange={e => setVenue(e.target.value)}
                placeholder="Search venue..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm outline-none"
            >
              <option value="">All Categories</option>
              <option value="Music">Music</option>
              <option value="Sports">Sports</option>
              <option value="Arts">Arts</option>
              <option value="Comedy">Comedy</option>
              <option value="Food">Food</option>
              <option value="Technology">Technology</option>
              <option value="Conference">Conference</option>
              <option value="Theatre">Theatre</option>
            </select>

            <div>
              <label className="mb-2 block text-xs text-gray-400">
                From Date
              </label>

              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-400">
                To Date
              </label>

              <input
                type="date"
                min={dateFrom || undefined}
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">

              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                placeholder="Min ₹"
                className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-3 py-3 text-sm"
              />

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
                className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-3 py-3 text-sm"
              />

            </div>

          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

            <button
              onClick={resetFilters}
              className="text-sm text-violet-400 hover:text-violet-300"
            >
              Reset filters
            </button>

            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm"
            >
              <option value="recommended">Recommended</option>
              <option value="low">Price: Low to high</option>
              <option value="high">Price: High to low</option>
            </select>

          </div>

        </div>

        {/* Event Results */}

        <div className="mt-12 flex items-center justify-between">

          <h2 className="text-2xl font-bold">
            Upcoming Events
          </h2>

          <span className="text-sm text-gray-400">
            {events.length} events found
          </span>

        </div>

        {loading ? (

          <div className="flex justify-center py-28">
            <Loader2
              size={40}
              className="animate-spin text-violet-400"
            />
          </div>

        ) : error ? (

          <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <AlertCircle className="mx-auto text-red-400" size={35} />

            <p className="mt-4 text-red-400">{error}</p>

            <button
              onClick={fetchEvents}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-3"
            >
              Retry
            </button>
          </div>

        ) : sortedEvents.length === 0 ? (

          <div className="py-24 text-center">
            <Search size={45} className="mx-auto text-gray-500" />

            <h3 className="mt-5 text-xl font-bold">
              No events found
            </h3>

            <p className="mt-2 text-gray-400">
              Try changing your search or filters.
            </p>
          </div>

        ) : (

          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {sortedEvents.map(event => {

              const upcoming = isUpcoming(event.starts_at)
              const available = event.seats_available > 0

              return (

                <article
                  key={event.id}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-[#151829] transition hover:-translate-y-1 hover:border-violet-500/40"
                >

                  <div className="relative h-52 overflow-hidden">

                    <img
                      src={getEventImage(event)}
                      alt={event.name}
                      loading="lazy"
                      onError={e => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src =
                          categoryImages[event.category] || fallbackImage
                      }}
                      className="h-full w-full object-cover transition duration-700 hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#151829]/60 to-transparent" />

                    <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-violet-300 backdrop-blur">
                      {event.category}
                    </span>

                  </div>

                  <div className="p-6">

                    <div className="flex items-center justify-between">

                      <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">
                        {event.category}
                      </span>

                      <span className={`text-xs font-semibold ${
                        available
                          ? 'text-green-400'
                          : 'text-red-400'
                      }`}>
                        {available
                          ? `${event.seats_available} seats left`
                          : 'Sold Out'
                        }
                      </span>

                    </div>

                    <h3 className="mt-5 text-xl font-bold">
                      {event.name}
                    </h3>

                    <p className="mt-3 flex items-center gap-2 text-sm text-gray-400">
                      <MapPin size={15} />
                      {event.venue}
                    </p>

                    <p className="mt-3 flex items-center gap-2 text-sm text-gray-400">
                      <CalendarDays size={15} />
                      {formatDate(event.starts_at)}
                    </p>

                    <p className="mt-4 line-clamp-2 text-sm text-gray-400">
                      {event.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">

                      <div>
                        <p className="text-xs text-gray-500">
                          Ticket price
                        </p>

                        <p className="mt-1 text-2xl font-extrabold text-violet-400">
                          ₹{Number(event.ticket_price).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        disabled={!upcoming || !available}
                        onClick={() => openBooking(event)}
                        className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-gray-700"
                      >
                        {!upcoming
                          ? 'Event Started'
                          : !available
                            ? 'Sold Out'
                            : 'Book Now'
                        }
                      </button>

                    </div>

                  </div>

                </article>

              )
            })}

          </div>

        )}

      </div>

      {/* Booking Modal */}

      {selectedEvent && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#151829] p-7">

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                Book Tickets
              </h2>

              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X />
              </button>

            </div>

            <h3 className="mt-6 text-lg font-semibold">
              {selectedEvent.name}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              {selectedEvent.venue}
            </p>

            <div className="mt-7">

              <label className="text-sm text-gray-400">
                Number of tickets
              </label>

              <input
                type="number"
                min="1"
                max={selectedEvent.seats_available}
                step="1"
                value={quantity}
                onChange={e => {
                  const value = e.target.value
                  setQuantity(value === '' ? '' : Number(value))
                }}
                className="mt-3 w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-4 text-white outline-none focus:border-violet-500"
              />

              <p className="mt-2 text-xs text-gray-500">
                Maximum available: {selectedEvent.seats_available}
              </p>

            </div>

            <div className="mt-6 rounded-xl bg-[#0b0d19] p-5">

              <div className="flex justify-between text-sm text-gray-400">
                <span>Price per ticket</span>

                <span>
                  ₹{Number(selectedEvent.ticket_price).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-400">
                <span>Quantity</span>
                <span>{quantity || 0}</span>
              </div>

              <div className="mt-5 flex justify-between border-t border-white/10 pt-5">

                <span className="font-bold">
                  Total Amount
                </span>

                <span className="text-xl font-extrabold text-violet-400">
                  ₹{(
                    Number(selectedEvent.ticket_price) *
                    (Number(quantity) || 0)
                  ).toLocaleString('en-IN')}
                </span>

              </div>

            </div>

            {message && (
              <p className="mt-4 text-sm text-red-400">
                {message}
              </p>
            )}

            <button
              onClick={confirmBooking}
              disabled={
                booking ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > selectedEvent.seats_available
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {booking ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  Confirm Booking
                </>
              )}

            </button>

          </div>

        </div>

      )}

    </main>
  )
}