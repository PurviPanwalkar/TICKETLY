
import { CalendarDays, MapPin, Heart, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function EventCard({ event }) {
  const [favorite, setFavorite] = useState(false)

  return (
    <article className="event-card overflow-hidden rounded-2xl border border-white/10 bg-[#151829]">

      <div className="relative h-52 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 hover:scale-110"
        />

        <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-violet-300 backdrop-blur">
          {event.category}
        </span>

        <button
          onClick={() => setFavorite(!favorite)}
          aria-label="Toggle favourite"
          className="absolute right-4 top-4 rounded-full bg-black/60 p-2.5"
        >
          <Heart
            size={17}
            fill={favorite ? '#fb7185' : 'none'}
            color={favorite ? '#fb7185' : 'white'}
          />
        </button>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold">{event.title}</h3>

        <div className="mt-4 space-y-3 text-xs text-gray-400">
          <p className="flex items-center gap-2">
            <CalendarDays size={15}/>
            {event.date} · {event.time}
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={15}/>
            {event.location}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <div>
            <p className="text-[10px] text-gray-500">STARTING FROM</p>
            <p className="mt-1 text-xl font-bold">
              ₹{event.price}
            </p>
          </div>

          <Link
            to={`/explore?event=${event.id}`}
            className="rounded-xl bg-violet-600 p-3 transition hover:bg-violet-500"
            aria-label={`View ${event.title}`}
          >
            <ArrowUpRight size={19}/>
          </Link>
        </div>
      </div>
    </article>
  )
}
