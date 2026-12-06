import { useParams } from 'react-router-dom'
import PropertyList from '../components/PropertyList'
import NotFound from './NotFound'
import { CATEGORY_MAP } from '../utils/constants'

export default function CategoryPage() {
  const { slug } = useParams()
  const category = CATEGORY_MAP[slug]

  if (!category) return <NotFound />

  const Icon = category.icon

  return (
    <div className="container-page py-10">
      <h1 className="flex items-center gap-3 font-display text-4xl font-bold">
        <Icon className="text-velvet" /> {category.label}
      </h1>
      <div className="mt-8">
        <PropertyList key={slug} category={slug} />
      </div>
    </div>
  )
}