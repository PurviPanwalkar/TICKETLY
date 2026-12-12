import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Music2,
  Trophy,
  Palette,
  Mic2,
  Utensils,
  Code2,
  Search,
  Ticket,
  ShieldCheck,
  Heart
} from 'lucide-react'

import { motion } from 'framer-motion'
import api from '../services/api'
import EventCard from '../components/EventCard'

const categories = [
  { name: 'Music', icon: Music2 },
  { name: 'Sports', icon: Trophy },
  { name: 'Arts', icon: Palette },
  { name: 'Comedy', icon: Mic2 },
  { name: 'Food', icon: Utensils },
  { name: 'Technology', icon: Code2 }
]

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

function formatEvent(event) {
  const startDate = new Date(event.starts_at)

  return {
    id: event.id,
    title: event.name,
    category: event.category,
    location: event.venue,

    date: startDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }),

    time: startDate.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }),

    price: event.ticket_price,
    image: getEventImage(event),
    description: event.description || '',
    seats_available: event.seats_available
  }
}

export default function Home() {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchEvents() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/events')
      setEvents(response.data.map(formatEvent))
    } catch (err) {
      console.error('Home events error:', err)
      setError('Unable to load events. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const filteredEvents = events.filter(event => {
    const categoryMatch =
      category === 'All' || event.category === category

    const searchMatch =
      `${event.title} ${event.location} ${event.category}`
        .toLowerCase()
        .includes(search.toLowerCase())

    return categoryMatch && searchMatch
  })

  return (
    <main>

      {/* HERO */}

      <section className="relative overflow-hidden">

        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/20 blur-[130px]" />

        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-pink-600/10 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >

            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs font-bold tracking-wider text-violet-300">
              <Sparkles size={14} />
              MADE FOR MOMENTS THAT MATTER
            </div>

            <h1 className="mt-7 text-5xl font-extrabold leading-[1.12] tracking-tight md:text-7xl">
              Life is better
              <span className="gradient-text block">
                experienced.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-400 md:text-lg">
              From electrifying concerts to unforgettable
              experiences, find events that make every
              moment worth remembering.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                to="/explore"
                className="rounded-xl bg-violet-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-1 hover:bg-violet-500"
              >
                Explore Events
                <ArrowUpRight className="ml-2 inline" size={17} />
              </Link>

              <a
                href="#categories"
                className="rounded-xl border border-white/15 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse Categories
              </a>

            </div>

            <div className="mt-12 flex flex-wrap gap-10">

              <div>
                <p className="text-2xl font-extrabold text-white">Experience</p>
                <p className="mt-1 text-xs text-gray-400">Something new</p>
              </div>

              <div>
                <p className="text-2xl font-extrabold text-white">Connect</p>
                <p className="mt-1 text-xs text-gray-400">With your people</p>
              </div>

              <div>
                <p className="text-2xl font-extrabold text-white">Remember</p>
                <p className="mt-1 text-xs text-gray-400">Every moment</p>
              </div>

            </div>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >

            <div className="absolute -inset-4 rounded-[35px] bg-violet-600/20 blur-3xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10">

              <img
                src={fallbackImage}
                alt="Live concert"
                className="h-[430px] w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d19] via-transparent to-black/10" />

              <div className="absolute bottom-0 left-0 p-8">

                <span className="rounded-full bg-violet-600 px-3 py-1.5 text-[10px] font-bold tracking-widest text-white">
                  THE EXPERIENCE STARTS HERE
                </span>

                <h2 className="mt-4 text-3xl font-extrabold text-white">
                  Feel every moment.
                </h2>

                <p className="mt-2 text-sm text-gray-300">
                  Make memories worth keeping.
                </p>

              </div>

            </div>

          </motion.div>

        </div>

      </section>

      {/* CATEGORIES */}

      <section id="categories" className="mx-auto max-w-7xl px-5 py-14">

        <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
          FIND YOUR VIBE
        </p>

        <h2 className="mt-3 text-3xl font-extrabold text-white">
          Choose your interest
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">

          {categories.map(({ name, icon: Icon }) => (

            <button
              key={name}
              onClick={() => {
                setCategory(name)
                document.getElementById('events')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }}
              className={`flex flex-col items-center gap-3 rounded-2xl border p-6 text-white transition hover:-translate-y-1 ${
                category === name
                  ? 'border-violet-500 bg-violet-600/20'
                  : 'border-white/10 bg-white/[0.03] hover:border-violet-400/40'
              }`}
            >
              <Icon size={25} className="text-violet-400" />
              <span className="text-sm font-semibold">{name}</span>
            </button>

          ))}

        </div>

      </section>

      {/* EVENT LIST */}

      <section id="events" className="mx-auto max-w-7xl px-5 py-16">

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

          <div>

            <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
              HANDPICKED FOR YOU
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
              Events worth your time
            </h2>

            <p className="mt-3 text-sm text-gray-400">
              Give yourself something exciting to look forward to.
            </p>

          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">

            <Search size={18} className="text-gray-400" />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
            />

          </div>

        </div>

        <div className="mt-7 flex flex-wrap gap-2">

          {['All', ...categories.map(c => c.name)].map(item => (

            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                category === item
                  ? 'bg-violet-600 text-white'
                  : 'border border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              {item}
            </button>

          ))}

        </div>

        <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

          {loading && (
            <p className="col-span-full py-12 text-center text-gray-400">
              Loading events...
            </p>
          )}

          {!loading && error && (
            <div className="col-span-full py-12 text-center">

              <p className="text-red-400">{error}</p>

              <button
                onClick={fetchEvents}
                className="mt-4 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>

            </div>
          )}

          {!loading && !error && filteredEvents.map((event, index) => (

            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
            >
              <EventCard event={event} />
            </motion.div>

          ))}

        </div>

        {!loading && !error && filteredEvents.length === 0 && (

          <div className="py-20 text-center">

            <Search size={35} className="mx-auto text-gray-500" />

            <p className="mt-4 font-bold text-white">No events found</p>

            <p className="mt-2 text-sm text-gray-400">
              Try another search or category.
            </p>

            <button
              onClick={() => {
                setSearch('')
                setCategory('All')
              }}
              className="mt-5 text-sm font-semibold text-violet-400"
            >
              Clear filters
            </button>

          </div>

        )}

        <div className="mt-12 text-center">

          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-7 py-4 text-sm font-bold text-white transition hover:border-violet-400 hover:bg-white/10"
          >
            Explore all events
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>

      {/* ABOUT TICKETLY */}

      <section id="about" className="mx-auto max-w-7xl px-5 py-16">

        <div className="grid gap-10 rounded-3xl border border-white/10 bg-[#121526] p-8 md:grid-cols-2 md:p-14">

          <div>

            <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
              ABOUT TICKETLY
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">
              More than tickets.
              <span className="block text-violet-400">
                Moments that matter.
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-8 text-gray-300 md:text-base">
              Ticketly brings events and experiences together
              in one place. From concerts and sports to food,
              arts and technology, we make it easier to book
              the moments you don't want to miss.
            </p>

          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <Search size={28} className="text-violet-400" />
              <h3 className="mt-5 font-bold text-white">
                Events for everyone
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Browse different categories and choose experiences that match your interests.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <Ticket size={28} className="text-violet-400" />
              <h3 className="mt-5 font-bold text-white">
                Easy booking
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Select your tickets and reserve your place with ease.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <ShieldCheck size={28} className="text-violet-400" />
              <h3 className="mt-5 font-bold text-white">
                Simple management
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Manage your bookings and keep track of your plans.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <Heart size={28} className="text-violet-400" />
              <h3 className="mt-5 font-bold text-white">
                Memories that last
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Spend less time planning and more time enjoying life.
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* BRAND CLOSING SECTION */}

      <section className="mx-auto max-w-7xl px-5 py-16">

        <div className="relative overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-violet-950 via-[#29205c] to-[#17132e] p-8 shadow-2xl shadow-violet-950/20 md:p-16">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-pink-500/20 blur-3xl" />

          <div className="relative mx-auto max-w-3xl text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <Heart size={27} className="text-violet-200" />
            </div>

            <p className="mt-6 text-xs font-bold tracking-[0.25em] text-violet-200">
              THE TICKETLY EXPERIENCE
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Every ticket holds a memory.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-violet-100 md:text-base">
              Some moments deserve to be more than just moments.
              The excitement, the laughter, the music, the people.
              Make room for experiences you'll remember long after
              the event ends.
            </p>

            <div className="mt-9">
              <p className="text-sm font-extrabold tracking-[0.2em] text-white md:text-base">
                TICKETLY
              </p>

              <p className="mt-2 text-xs font-semibold tracking-[0.25em] text-violet-200">
                BE THERE. LIVE IT. REMEMBER IT.
              </p>
            </div>

          </div>

        </div>

      </section>

    </main>
  )
}