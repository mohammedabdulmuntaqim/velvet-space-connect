import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import Hero from '../components/Hero'
import CategoryBar from '../components/CategoryBar'
import PropertyList from '../components/PropertyList'
import AiSearchBox from '../components/AiSearchBox'
import Recommendations from '../components/Recommendations'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <>
      <Hero />
      <CategoryBar />

      <section className="container-page mt-12">
        <div className="rounded-2xl bg-surface p-6 shadow-md">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
            <Sparkles className="text-velvet" /> Describe what you want
          </h2>
          <p className="mb-4 mt-1 text-sm text-ink/70">
            Write it in your own words and we turn it into a search.
          </p>
          <AiSearchBox />
        </div>
      </section>

      <Recommendations />

      <section className="container-page mt-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold">Latest spaces</h2>
          <Link to="/explore" className="font-semibold text-velvet hover:underline">
            View all →
          </Link>
        </div>
        <PropertyList limit={6} paginate={false} />
      </section>

      {/* Owner invitation: hidden once you are logged in */}
      {!user && (
        <section className="container-page mt-16">
          <div className="rounded-3xl bg-velvet px-6 py-12 text-center text-white">
            <h2 className="font-display text-3xl font-bold">Own a space? List it with us.</h2>
            <p className="mx-auto mt-3 max-w-xl text-lavender">
              Reach guests directly, manage booking requests, and stay in control.
            </p>
            <Link
              to="/register"
              className="mt-6 inline-flex rounded-full bg-white px-6 py-2.5 font-semibold text-velvet transition hover:bg-lavender"
            >
              Become an Owner
            </Link>
          </div>
        </section>
      )}
    </>
  )
}