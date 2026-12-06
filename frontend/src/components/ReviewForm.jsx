import { useState } from 'react'
import toast from 'react-hot-toast'
import { StarPicker } from './Stars'
import { createReview } from '../services/reviewService'
import getErrorMessage from '../utils/getErrorMessage'

// Shown to the guest on a Completed booking. onDone runs after the review is saved.
export default function ReviewForm({ bookingId, onDone }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) {
      toast.error('Choose a rating from 1 to 5 stars')
      return
    }

    setSaving(true)
    try {
      await createReview({ bookingId, rating, comment: comment.trim() })
      toast.success('Thank you for your review!')
      onDone()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-6 rounded-2xl bg-surface p-5 shadow-md">
      <h2 className="font-display text-xl font-bold">How was your stay?</h2>
      <p className="mt-1 text-sm text-ink/70">Your review helps other guests. It shows your first name only.</p>

      <form onSubmit={submit} className="mt-4 space-y-4">
        <StarPicker value={rating} onChange={setRating} />

        <textarea
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell others about the space, the owner and the surroundings (optional)"
          className="input"
        />

        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? 'Saving...' : 'Submit review'}
        </button>
      </form>
    </section>
  )
}