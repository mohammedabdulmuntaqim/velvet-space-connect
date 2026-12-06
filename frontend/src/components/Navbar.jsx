import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, UserCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import NotificationBell from './NotificationBell'
import { useAuth } from '../context/AuthContext'
import { getOwnerStats } from '../services/bookingService'

const baseLinks = [
  { label: 'Explore', to: '/explore' },
  { label: 'Trending', to: '/trending' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const customerLinks = [
  { label: 'My bookings', to: '/my-bookings' },
  { label: 'Wishlist', to: '/wishlist' },
]

const ownerLinks = [
  { label: 'Dashboard', to: '/owner/dashboard' },
  { label: 'Booking requests', to: '/owner/bookings', badge: true },
]

const adminLinks = [{ label: 'Admin dashboard', to: '/admin' }]

// Shows Login/Register or the user's name + Logout
function AuthArea({ className, onDone }) {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  if (loading) return null // avoids a flash of Login buttons while we check the cookie

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    onDone?.()
    navigate('/')
  }

  if (user) {
    return (
      <div className={className}>
        <Link
          to={user.role === 'admin' ? '/admin' : '/profile'}
          onClick={onDone}
          className="flex items-center gap-2 font-medium hover:text-velvet"
        >
          <UserCircle size={20} /> {user.name.split(' ')[0]}
        </Link>
        <button onClick={handleLogout} className="btn-outline !py-1.5">
          <LogOut size={16} /> Logout
        </button>
      </div>
    )
  }

  return (
    <div className={className}>
      <Link to="/login" onClick={onDone} className="btn-outline !py-1.5">Login</Link>
      <Link to="/register" onClick={onDone} className="btn-primary !py-1.5">Register</Link>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(0) // requests waiting for the owner
  const { user } = useAuth()
  const { pathname } = useLocation()

  // Owners: check for new requests when the page changes
  useEffect(() => {
    if (user?.role !== 'owner') {
      setPending(0)
      return
    }

    let ignore = false
    getOwnerStats()
      .then((res) => { if (!ignore) setPending(res.counts.pending) })
      .catch(() => {})

    return () => { ignore = true }
  }, [user?.role, pathname])

  let links = baseLinks
  if (user?.role === 'customer') links = [...baseLinks, ...customerLinks]
  if (user?.role === 'owner') links = [...baseLinks, ...ownerLinks]
  if (user?.role === 'admin') links = [...baseLinks, ...adminLinks]

  const linkClass = ({ isActive }) =>
    `font-medium transition hover:text-velvet ${isActive ? 'text-velvet' : 'text-ink'}`

  const label = (link) => (
    <>
      {link.label}
      {link.badge && pending > 0 && (
        <span className="ml-1.5 rounded-full bg-velvet px-2 py-0.5 text-xs font-semibold text-white">
          {pending}
        </span>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-40 bg-surface/90 shadow-sm backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between">
        <Logo />

        <div className="hidden items-center gap-6 md:flex lg:gap-8">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {label(l)}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <NotificationBell />
          <ThemeToggle />
          <AuthArea className="flex items-center gap-3" />
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <NotificationBell />
          <ThemeToggle />
          <button className="p-2 text-ink" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="space-y-4 border-t border-ink/10 bg-surface px-4 py-4 md:hidden">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `block font-medium ${isActive ? 'text-velvet' : 'text-ink'}`}
              onClick={() => setOpen(false)}
            >
              {label(l)}
            </NavLink>
          ))}
          <AuthArea className="flex flex-col gap-3 pt-2" onDone={() => setOpen(false)} />
        </div>
      )}
    </header>
  )
}