import { useEffect, useState } from 'react'

import {
  LayoutDashboard,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  Ticket,
  IndianRupee,
  MapPin,
  Clock,
  X,
  Loader2,
  RefreshCw,
  Armchair,
  AlertCircle,
  CheckCircle,
  ImagePlus,
} from 'lucide-react'

import api from '../services/api'


const initialForm = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  description: '',
  starts_at: '',
  ticket_price: '',
  seats_available: '',
}

const categories = [
  'Music',
  'Technology',
  'Comedy',
  'Sports',
  'Arts',
  'Food',
  'Other',
]


// ==========================================
// ERROR HANDLER
// ==========================================

function getErrorMessage(err) {
  const detail = err.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    return detail
      .map(item => {
        if (typeof item === 'string') return item
        return item.msg || 'Validation error'
      })
      .join(', ')
  }

  if (detail && typeof detail === 'object') {
    return detail.msg || JSON.stringify(detail)
  }

  return err.message || 'Something went wrong. Please try again.'
}


// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(value) {
  if (!value) return 'N/A'

  return new Date(
    value.endsWith('Z') ? value : `${value}Z`
  ).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}


// ==========================================
// UTC TO LOCAL INPUT
// ==========================================

function toLocalInput(value) {
  if (!value) return ''

  const date = new Date(
    value.endsWith('Z') ? value : `${value}Z`
  )

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16)
}


// ==========================================
// IMAGE URL
// ==========================================

function getImageUrl(imageUrl) {
  if (!imageUrl) return ''

  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
  ) {
    return imageUrl
  }

  const baseURL = api.defaults.baseURL || ''

  return `${baseURL.replace(/\/$/, '')}/${imageUrl.replace(/^\//, '')}`
}


// ==========================================
// MAIN COMPONENT
// ==========================================

export default function AdminDashboard() {

  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)

  const [editingEvent, setEditingEvent] = useState(null)

  const [form, setForm] = useState(initialForm)

  // IMAGE STATES

  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  // NOTIFICATIONS

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // SEAT MANAGEMENT

  const [seatEvent, setSeatEvent] = useState(null)
  const [additionalSeats, setAdditionalSeats] = useState('')


  // ==========================================
  // FETCH EVENTS
  // ==========================================

  async function fetchEvents() {

    setLoading(true)
    setError('')

    try {

      const response = await api.get('/api/events', {
        params: {
          upcoming: false,
        },
      })

      setEvents(
        Array.isArray(response.data) ? response.data : []
      )

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setLoading(false)

    }
  }


  useEffect(() => {
    fetchEvents()
  }, [])


  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  function openAddForm() {

    setEditingEvent(null)

    setForm(initialForm)

    setSelectedImage(null)
    setImagePreview('')

    setMessage('')
    setError('')

    setShowForm(true)
  }


  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  function openEditForm(event) {

    setEditingEvent(event)

    setForm({
      event_code: event.event_code || '',
      name: event.name || '',
      venue: event.venue || '',
      category: event.category || '',
      description: event.description || '',
      starts_at: toLocalInput(event.starts_at),
      ticket_price: event.ticket_price ?? '',
      seats_available: event.seats_available ?? '',
    })

    setSelectedImage(null)

    setImagePreview(
      getImageUrl(event.image_url)
    )

    setMessage('')
    setError('')

    setShowForm(true)
  }


  // ==========================================
  // CLOSE FORM
  // ==========================================

  function closeForm() {

    setShowForm(false)

    setEditingEvent(null)

    setForm(initialForm)

    setSelectedImage(null)
    setImagePreview('')

  }


  // ==========================================
  // INPUT CHANGE
  // ==========================================

  function handleChange(e) {

    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))

  }


  // ==========================================
  // IMAGE SELECTION
  // ==========================================

  function handleImageChange(e) {

    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {

      setError(
        'Only JPG, PNG and WEBP images are allowed.'
      )

      e.target.value = ''

      return
    }

    if (file.size > 5 * 1024 * 1024) {

      setError(
        'Image size must not exceed 5 MB.'
      )

      e.target.value = ''

      return
    }

    setError('')

    setSelectedImage(file)

    setImagePreview(
      URL.createObjectURL(file)
    )

  }


  // ==========================================
  // REMOVE SELECTED IMAGE
  // ==========================================

  function removeSelectedImage() {

    setSelectedImage(null)

    setImagePreview(
      editingEvent
        ? getImageUrl(editingEvent.image_url)
        : ''
    )

  }


  // ==========================================
  // CREATE / UPDATE EVENT
  // ==========================================

  async function handleSubmit(e) {

    e.preventDefault()

    setSaving(true)

    setError('')
    setMessage('')

    try {

      const payload = {
        ...form,

        starts_at: new Date(
          form.starts_at
        ).toISOString(),

        ticket_price: Number(
          form.ticket_price
        ),

        seats_available: Number(
          form.seats_available
        ),
      }

      let savedEvent

      // UPDATE EVENT

      if (editingEvent) {

        const response = await api.put(
          `/api/events/${editingEvent.id}`,
          payload
        )

        savedEvent = response.data

      }

      // CREATE EVENT

      else {

        const response = await api.post(
          '/api/events',
          payload
        )

        savedEvent = response.data

      }


      // IMAGE UPLOAD

      if (selectedImage) {

        if (!savedEvent?.id) {
          throw new Error(
            'Event was saved, but its ID was not returned by the API.'
          )
        }

        const imageData = new FormData()

        imageData.append(
          'image',
          selectedImage
        )

        await api.post(
          `/api/events/${savedEvent.id}/image`,
          imageData
        )

      }


      setMessage(
        editingEvent
          ? 'Event updated successfully!'
          : 'Event created successfully!'
      )

      closeForm()

      await fetchEvents()

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setSaving(false)

    }

  }


  // ==========================================
  // DELETE EVENT
  // ==========================================

  async function handleDelete(event) {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {

      await api.delete(
        `/api/events/${event.id}`
      )

      setMessage(
        'Event deleted successfully!'
      )

      await fetchEvents()

    } catch (err) {

      setError(getErrorMessage(err))

    }

  }


  // ==========================================
  // ADD SEATS
  // ==========================================

  async function handleAddSeats(e) {

    e.preventDefault()

    if (!seatEvent) return

    setSaving(true)

    setError('')
    setMessage('')

    try {

      await api.post(
        `/api/events/${seatEvent.id}/add-seats`,
        {
          seats: Number(additionalSeats),
        }
      )

      setMessage(
        'Additional seats added successfully!'
      )

      setSeatEvent(null)

      setAdditionalSeats('')

      await fetchEvents()

    } catch (err) {

      setError(getErrorMessage(err))

    } finally {

      setSaving(false)

    }

  }


  // ==========================================
  // STATISTICS
  // ==========================================

  const totalSeats = events.reduce(
    (total, event) =>
      total + Number(event.seats_available || 0),
    0
  )

  const averagePrice = events.length
    ? events.reduce(
        (total, event) =>
          total + Number(event.ticket_price || 0),
        0
      ) / events.length
    : 0

  const totalCategories = new Set(
    events.map(event => event.category)
  ).size


  // ==========================================
  // UI
  // ==========================================

  return (

    <main className="min-h-screen bg-[#0b0d19] px-5 py-10 text-white">

      <div className="mx-auto max-w-7xl">


        {/* HEADER */}

        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>

            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-400">

              <LayoutDashboard size={17} />

              ADMIN CONTROL PANEL

            </div>

            <h1 className="text-3xl font-extrabold md:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage events, ticket availability and event information.
            </p>

          </div>


          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold transition hover:bg-violet-500"
          >

            <Plus size={19} />

            Add New Event

          </button>

        </div>


        {/* NOTIFICATIONS */}

        {message && (

          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">

            <CheckCircle size={19} />

            {message}

          </div>

        )}


        {error && (

          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">

            <AlertCircle size={19} />

            <span>{error}</span>

          </div>

        )}


        {/* STATISTICS */}

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            title="Total Events"
            value={events.length}
            icon={<CalendarDays size={22} />}
          />

          <StatCard
            title="Available Seats"
            value={totalSeats.toLocaleString('en-IN')}
            icon={<Armchair size={22} />}
          />

          <StatCard
            title="Average Ticket Price"
            value={`₹${averagePrice.toFixed(2)}`}
            icon={<IndianRupee size={22} />}
          />

          <StatCard
            title="Event Categories"
            value={totalCategories}
            icon={<Ticket size={22} />}
          />

        </div>


        {/* EVENT MANAGEMENT */}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#151829]">


          <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center">

            <div>

              <h2 className="text-xl font-bold">
                Event Management
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                View and manage all your events.
              </p>

            </div>


            <button
              onClick={fetchEvents}
              disabled={loading}
              className="flex items-center gap-2 self-start rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50 sm:self-auto"
            >

              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh

            </button>

          </div>


          {/* LOADING */}

          {loading ? (

            <div className="flex min-h-64 items-center justify-center gap-3 text-gray-400">

              <Loader2 className="animate-spin" />

              Loading events...

            </div>


          ) : events.length === 0 ? (

            <div className="flex min-h-64 flex-col items-center justify-center text-center">

              <CalendarDays
                size={45}
                className="mb-4 text-gray-600"
              />

              <h3 className="text-lg font-bold">
                No events found
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Start by creating your first event.
              </p>

            </div>


          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] text-left">

                <thead className="bg-black/20 text-xs uppercase tracking-wider text-gray-500">

                  <tr>

                    <th className="px-6 py-4">Event</th>

                    <th className="px-6 py-4">Category</th>

                    <th className="px-6 py-4">Date</th>

                    <th className="px-6 py-4">Price</th>

                    <th className="px-6 py-4">Seats</th>

                    <th className="px-6 py-4">Actions</th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-white/5">

                  {events.map(event => (

                    <tr
                      key={event.id}
                      className="transition hover:bg-white/[0.03]"
                    >

                      {/* EVENT */}

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          {event.image_url && (

                            <img
                              src={getImageUrl(event.image_url)}
                              alt={event.name}
                              className="h-12 w-16 rounded-lg object-cover"
                            />

                          )}

                          <div>

                            <p className="font-bold">
                              {event.name}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">

                              <MapPin size={12} />

                              {event.venue}

                            </p>

                            <p className="mt-1 text-xs text-gray-600">
                              {event.event_code}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* CATEGORY */}

                      <td className="px-6 py-5">

                        <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">

                          {event.category}

                        </span>

                      </td>


                      {/* DATE */}

                      <td className="px-6 py-5 text-sm text-gray-400">

                        <div className="flex items-center gap-2">

                          <Clock size={14} />

                          {formatDate(event.starts_at)}

                        </div>

                      </td>


                      {/* PRICE */}

                      <td className="px-6 py-5 font-semibold">

                        ₹{Number(event.ticket_price).toFixed(2)}

                      </td>


                      {/* SEATS */}

                      <td className="px-6 py-5">

                        <span className="font-bold text-green-400">
                          {event.seats_available}
                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => openEditForm(event)}
                            title="Edit Event"
                            className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400 transition hover:bg-blue-500/20"
                          >

                            <Pencil size={16} />

                          </button>


                          <button
                            onClick={() => {
                              setSeatEvent(event)
                              setAdditionalSeats('')
                            }}
                            title="Add Seats"
                            className="rounded-lg bg-green-500/10 p-2.5 text-green-400 transition hover:bg-green-500/20"
                          >

                            <Plus size={17} />

                          </button>


                          <button
                            onClick={() => handleDelete(event)}
                            title="Delete Event"
                            className="rounded-lg bg-red-500/10 p-2.5 text-red-400 transition hover:bg-red-500/20"
                          >

                            <Trash2 size={16} />

                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>


        {/* ADD / EDIT EVENT MODAL */}

        {showForm && (

          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">

            <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#151829] p-6 shadow-2xl sm:p-8">


              {/* MODAL HEADER */}

              <div className="mb-7 flex items-center justify-between">

                <div>

                  <h2 className="text-2xl font-bold">

                    {editingEvent
                      ? 'Edit Event'
                      : 'Create New Event'}

                  </h2>

                  <p className="mt-1 text-sm text-gray-400">
                    Enter the event information below.
                  </p>

                </div>


                <button
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                >

                  <X size={21} />

                </button>

              </div>


              {/* EVENT FORM */}

              <form
                onSubmit={handleSubmit}
                className="grid gap-5 sm:grid-cols-2"
              >


                <InputField
                  label="Event Code"
                  name="event_code"
                  value={form.event_code}
                  onChange={handleChange}
                  placeholder="EVT007"
                  required
                />


                <InputField
                  label="Event Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Music Festival"
                  required
                />


                <InputField
                  label="Venue"
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  placeholder="Event venue"
                  required
                />


                {/* CATEGORY */}

                <div>

                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Category
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  >

                    <option value="">
                      Select category
                    </option>

                    {categories.map(category => (

                      <option
                        key={category}
                        value={category}
                      >
                        {category}
                      </option>

                    ))}

                  </select>

                </div>


                <InputField
                  label="Event Date & Time"
                  name="starts_at"
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={handleChange}
                  required
                />


                <InputField
                  label="Ticket Price (₹)"
                  name="ticket_price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.ticket_price}
                  onChange={handleChange}
                  required
                />


                <InputField
                  label="Available Seats"
                  name="seats_available"
                  type="number"
                  min="0"
                  step="1"
                  value={form.seats_available}
                  onChange={handleChange}
                  required
                />


                {/* DESCRIPTION */}

                <div className="sm:col-span-2">

                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe your event..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />

                </div>


                {/* EVENT IMAGE UPLOAD */}

                <div className="sm:col-span-2">

                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Event Image
                  </label>

                  <div className="rounded-xl border border-dashed border-white/20 bg-[#0b0d19] p-5">


                    {/* IMAGE PREVIEW */}

                    {imagePreview && (

                      <div className="relative mb-5 overflow-hidden rounded-xl">

                        <img
                          src={imagePreview}
                          alt="Event preview"
                          className="h-52 w-full object-cover"
                        />

                        {selectedImage && (

                          <button
                            type="button"
                            onClick={removeSelectedImage}
                            className="absolute right-3 top-3 rounded-lg bg-black/70 p-2 text-white transition hover:bg-red-600"
                            title="Remove selected image"
                          >

                            <X size={18} />

                          </button>

                        )}

                      </div>

                    )}


                    {/* IMAGE INPUT */}

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl py-5 text-center transition hover:bg-white/5">

                      <ImagePlus
                        size={30}
                        className="mb-3 text-violet-400"
                      />

                      <span className="text-sm font-semibold text-white">

                        {selectedImage
                          ? 'Choose another image'
                          : imagePreview
                            ? 'Replace event image'
                            : 'Upload event image'}

                      </span>

                      <span className="mt-2 text-xs text-gray-500">
                        JPG, PNG or WEBP · Maximum 5 MB
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />

                    </label>


                    {/* SELECTED IMAGE */}

                    {selectedImage && (

                      <p className="mt-3 text-center text-xs text-green-400">
                        Selected: {selectedImage.name}
                      </p>

                    )}

                  </div>

                </div>


                {/* FORM BUTTONS */}

                <div className="flex gap-3 pt-2 sm:col-span-2">

                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saving}
                    className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 disabled:opacity-50"
                  >
                    Cancel
                  </button>


                  <button
                    type="submit"
                    disabled={saving}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-bold transition hover:bg-violet-500 disabled:opacity-50"
                  >

                    {saving && (

                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                    )}

                    {saving
                      ? 'Saving...'
                      : editingEvent
                        ? 'Update Event'
                        : 'Create Event'}

                  </button>

                </div>

              </form>

            </div>

          </div>

        )}


        {/* ADD SEATS MODAL */}

        {seatEvent && (

          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151829] p-7">

              <div className="mb-6 flex items-center justify-between">

                <h2 className="text-xl font-bold">
                  Add More Seats
                </h2>

                <button
                  onClick={() => setSeatEvent(null)}
                  disabled={saving}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/10"
                >

                  <X size={20} />

                </button>

              </div>


              <p className="mb-5 text-sm text-gray-400">
                {seatEvent.name}
              </p>


              <p className="mb-5 text-sm text-gray-300">

                Current available seats:{' '}

                <span className="font-bold text-green-400">
                  {seatEvent.seats_available}
                </span>

              </p>


              <form onSubmit={handleAddSeats}>

                <label className="mb-2 block text-sm font-medium">
                  Additional Seats
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={additionalSeats}
                  onChange={e => setAdditionalSeats(e.target.value)}
                  placeholder="Enter number of seats"
                  className="mb-6 w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm outline-none focus:border-violet-500"
                />

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-violet-600 py-3 text-sm font-bold hover:bg-violet-500 disabled:opacity-50"
                >

                  {saving ? 'Adding...' : 'Add Seats'}

                </button>

              </form>

            </div>

          </div>

        )}

      </div>

    </main>

  )

}


// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ title, value, icon }) {

  return (

    <div className="rounded-2xl border border-white/10 bg-[#151829] p-6">

      <div className="mb-5 flex items-center justify-between">

        <p className="text-sm text-gray-400">
          {title}
        </p>

        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
          {icon}
        </div>

      </div>

      <h3 className="text-2xl font-extrabold">
        {value}
      </h3>

    </div>

  )

}


// ==========================================
// REUSABLE INPUT FIELD
// ==========================================

function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
  ...props
}) {

  return (

    <div>

      <label className="mb-2 block text-sm font-medium text-gray-300">
        {label}
      </label>

      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        {...props}
        className="w-full rounded-xl border border-white/10 bg-[#0b0d19] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
      />

    </div>

  )

}
