import { NavLink, Outlet } from 'react-router-dom'

const TABS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/properties', label: 'Listings' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/reviews', label: 'Reviews' },
]

export default function AdminLayout() {
  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-bold">Admin dashboard</h1>

      <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-ink/10 pb-3" aria-label="Admin sections">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
                isActive ? 'bg-velvet text-white' : 'bg-surface hover:bg-tint'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  )
}