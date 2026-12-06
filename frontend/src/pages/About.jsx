import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, CalendarCheck, MessageCircle, House, ShieldCheck, Sparkles } from 'lucide-react'
import { SITE } from '../utils/siteInfo'

const GUEST_STEPS = [
  { icon: Search, title: 'Find a space', text: 'Search villas, farm houses, cabins, rooms and more, or just describe what you want.' },
  { icon: CalendarCheck, title: 'Send a request', text: 'Pick your dates and see the estimated price. The owner accepts or declines.' },
  { icon: MessageCircle, title: 'Connect directly', text: 'Once confirmed, call or message the owner. You agree on payment together.' },
]

const VALUES = [
  { icon: House, title: 'Real spaces, real owners', text: 'Every listing is reviewed by our team before it goes live.' },
  { icon: ShieldCheck, title: 'Clear and fair', text: 'No hidden fees. The price is an estimate, and no online payment is taken.' },
  { icon: Sparkles, title: 'Easy to use', text: 'A voice and text assistant helps you search and answers your questions.' },
]

export default function About() {
  useEffect(() => {
    document.title = `About | ${SITE.name}`
  }, [])

  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="font-display text-4xl font-bold">About {SITE.name}</h1>
      <p className="mt-2 font-medium text-velvet">{SITE.tagline}</p>
      <p className="mt-6 text-lg text-ink/80">
        {SITE.name} connects people who have a space with people who need one. Guests find villas, farm houses,
        cabins, rooms, flats, PG accommodation and shops. Owners reach guests directly, manage their requests, and
        stay in control of their listings.
      </p>

      <h2 className="mt-12 font-display text-2xl font-bold">How it works for guests</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {GUEST_STEPS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl bg-surface p-5 shadow-md">
            <Icon className="text-velvet" />
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-ink/70">{text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl font-bold">What we care about</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl bg-surface p-5 shadow-md">
            <Icon className="text-velvet" />
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-ink/70">{text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl font-bold">Own a space?</h2>
      <p className="mt-3 text-ink/80">
        Create an owner account, add your photos and details, and start receiving booking requests after a quick
        review.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/explore" className="btn-primary">Explore spaces</Link>
        <Link to="/register" className="btn-outline">Become an owner</Link>
        <Link to="/contact" className="btn-outline">Contact us</Link>
      </div>
    </div>
  )
}