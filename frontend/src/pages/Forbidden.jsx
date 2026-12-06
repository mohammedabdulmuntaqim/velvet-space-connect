import { Link } from 'react-router-dom'

export default function Forbidden() {
  return (
    <div className="container-page py-24 text-center">
      <p className="font-display text-7xl font-bold text-velvet">403</p>
      <h1 className="mt-4 text-2xl font-semibold">Access denied</h1>
      <p className="mt-2 text-ink/70">You don't have permission to view this page.</p>
      <Link to="/" className="btn-primary mt-6">Go Home</Link>
    </div>
  )
}