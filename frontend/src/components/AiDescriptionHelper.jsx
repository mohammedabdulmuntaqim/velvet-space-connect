import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { writeDescription } from '../services/aiService'
import getErrorMessage from '../utils/getErrorMessage'

// getContext() returns what the form already knows (type, city, bedrooms...).
// onUse(text) puts the approved text into the Description box.
export default function AiDescriptionHelper({ getContext, onUse }) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (notes.trim().length < 10) {
      toast.error('Write a few words about the property first')
      return
    }

    // Send only what is filled in
    const known = Object.fromEntries(
      Object.entries(getContext()).filter(
        ([, value]) => value !== '' && value !== undefined && !(Array.isArray(value) && value.length === 0)
      )
    )

    setLoading(true)
    try {
      const res = await writeDescription({ details: notes.trim(), ...known })
      setDraft(res.description)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const useDraft = () => {
    onUse(draft)
    toast.success('Added to your description. You can still edit it.')
    setOpen(false)
    setDraft('')
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-velvet hover:underline"
      >
        <Sparkles size={16} /> Write with AI
      </button>
    )
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-velvet/30 bg-tint p-4">
      <p className="text-sm font-semibold">Tell us the basics. The AI writes a draft that you can edit.</p>

      <textarea
        rows={3}
        maxLength={600}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Example: 3-bedroom farmhouse, swimming pool, garden, 20 minutes from Hyderabad"
        className="input"
      />

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="btn-primary !px-4 !py-1.5 text-sm disabled:opacity-60"
        >
          {loading ? 'Writing...' : draft ? 'Write again' : 'Write a draft'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm font-medium text-ink/70 hover:underline">
          Cancel
        </button>
      </div>

      {draft && (
        <div className="space-y-3">
          <label className="block text-sm font-medium">Draft (edit it as you like)</label>
          <textarea rows={7} value={draft} onChange={(e) => setDraft(e.target.value)} className="input" />
          <button type="button" onClick={useDraft} className="btn-primary !px-4 !py-1.5 text-sm">
            Use this description
          </button>
        </div>
      )}

      <p className="text-xs text-ink/60">
        AI can make mistakes. Check every detail before you publish. Do not include phone numbers or personal details.
      </p>
    </div>
  )
}