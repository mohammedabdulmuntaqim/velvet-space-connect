import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { searchByText } from '../services/aiService'
import { isSafeSearchPath } from '../utils/assistantTargets'
import getErrorMessage from '../utils/getErrorMessage'

const EXAMPLES = [
  'Farmhouse near Hyderabad for 8 people with a swimming pool, budget 6000 per night',
  '3 bedroom villa in Goa between 8k and 15k',
  'Cabin with parking and wifi for 4 guests',
]

export default function AiSearchBox() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const sentence = query.trim()
    if (sentence.length < 2) return

    setLoading(true)
    try {
      const res = await searchByText(sentence)

      // No filters were found, or the path is not one of ours: show the message and stay here
      if (Object.keys(res.filters).length === 0 || !isSafeSearchPath(res.path)) {
        toast(res.message)
        return
      }

      toast.success(res.message)
      navigate(res.path)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={500}
          placeholder="Describe the space you want, in your own words"
          className="input"
          aria-label="Describe the space you want"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0 disabled:opacity-60">
          <Sparkles size={18} /> {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setQuery(example)}
            className="rounded-full border border-velvet/40 px-3 py-1 text-xs text-velvet transition hover:bg-tint"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  )
}