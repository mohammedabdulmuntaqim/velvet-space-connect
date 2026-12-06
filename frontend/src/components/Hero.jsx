import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, CalendarDays, Users } from 'lucide-react'

export default function Hero() {
  const navigate = useNavigate()
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({ location: '', checkIn: '', checkOut: '', guests: 1 })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    Object.entries(form).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    navigate(`/search?${params.toString()}`)
  }

  const fieldClass =
    'flex flex-1 items-center gap-2 rounded-xl bg-white px-4 py-3 text-navy'
  const inputClass = 'w-full bg-transparent text-sm outline-none'

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-velvet/40 blur-3xl" />
      <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-lavender/20 blur-3xl" />

      <div className="container-page relative py-20 text-center sm:py-28">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-6xl">
          Discover Spaces. <span className="text-lavender">Connect People.</span>
          <br /> Book Experiences.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lavender/90">
          Villas, farm houses, cabins, rooms and more, directly from owners near you.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-10 flex max-w-5xl flex-col gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur md:flex-row"
        >
          <label className={fieldClass}>
            <MapPin size={18} className="text-velvet" />
            <input name="location" value={form.location} onChange={handleChange}
              placeholder="Where to? (e.g. Hyderabad)" className={inputClass} />
          </label>
          <label className={fieldClass}>
            <CalendarDays size={18} className="text-velvet" />
            <input type="date" name="checkIn" min={today} value={form.checkIn}
              onChange={handleChange} className={inputClass} />
          </label>
          <label className={fieldClass}>
            <CalendarDays size={18} className="text-velvet" />
            <input type="date" name="checkOut" min={form.checkIn || today} value={form.checkOut}
              onChange={handleChange} className={inputClass} />
          </label>
          <label className={fieldClass}>
            <Users size={18} className="text-velvet" />
            <input type="number" name="guests" min="1" value={form.guests}
              onChange={handleChange} className={inputClass} />
          </label>
          <button type="submit" className="btn-primary px-8">
            <Search size={18} /> Search
          </button>
        </form>
      </div>
    </section>
  )
}