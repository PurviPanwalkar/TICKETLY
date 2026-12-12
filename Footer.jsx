
import { Link } from 'react-router-dom'
import { Ticket, Camera, Mail, ArrowUpRight } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#090b15]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-3">

        <div>
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold">
            <Ticket className="text-violet-400"/>
            TICKETLY.
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500">
            Discover experiences, connect with people
            and create unforgettable memories.
          </p>
        </div>

        <div>
          <h3 className="font-bold">Explore</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-gray-500">
            <Link to="/explore" className="hover:text-white">All Events</Link>
            <Link to="/explore" className="hover:text-white">Popular Events</Link>
            <Link to="/explore" className="hover:text-white">Upcoming Events</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Connect with us</h3>
          <div className="mt-5 flex flex-col gap-4 text-sm text-gray-400">
            <a href="mailto:hello@ticketly.example" className="flex items-center gap-2">
              <Mail size={17}/> Email us <ArrowUpRight size={13}/>
            </a>
            <span className="flex items-center gap-2">
              <Camera size={17}/> Camera
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-6 text-center text-xs text-gray-600">
        © 2026 TICKETLY. All rights reserved. Project demonstration.
      </div>
    </footer>
  )
}
