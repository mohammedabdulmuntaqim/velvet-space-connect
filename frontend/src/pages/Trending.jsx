import { Flame } from 'lucide-react'
import PropertyList from '../components/PropertyList'

export default function Trending() {
  return (
    <div className="container-page py-10">
      <h1 className="flex items-center gap-2 font-display text-4xl font-bold">
        <Flame className="text-velvet" /> Trending now
      </h1>
      <p className="mt-2 text-ink/70">The most viewed spaces on Velvet Space Connect.</p>
      <div className="mt-8">
        <PropertyList sort="popular" />
      </div>
    </div>
  )
}