import { Link } from 'react-router-dom'

// variant="dark"  -> for light backgrounds (navbar)
// variant="light" -> for dark backgrounds (footer)
export default function Logo({ variant = 'dark' }) {
  const velvetText = variant === 'light' ? 'text-white' : 'text-ink'
  const subText = variant === 'light' ? 'text-lavender' : 'text-velvet'

  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Velvet Space Connect home">
      <svg width="42" height="42" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="vsc-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#6C3B83" />
            <stop offset="1" stopColor="#101C2C" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#vsc-grad)" />
        {/* roof */}
        <path d="M10 25 L24 12 L38 25" stroke="#F8F5EF" strokeWidth="3.5"
          strokeLinecap="round" strokeLinejoin="round" />
        {/* walls */}
        <path d="M15 24.5 V35 H33 V24.5" stroke="#E9DDF0" strokeWidth="3"
          strokeLinecap="round" strokeLinejoin="round" />
        {/* connection dot */}
        <circle cx="24" cy="29.5" r="3.5" fill="#E9DDF0" />
      </svg>

      <span className="leading-none">
        <span className={`block font-display text-xl font-bold ${velvetText}`}>Velvet</span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.25em] ${subText}`}>
          Space Connect
        </span>
      </span>
    </Link>
  )
}