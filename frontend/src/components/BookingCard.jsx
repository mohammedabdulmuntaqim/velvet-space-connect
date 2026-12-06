import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import ContactForm from './ContactForm'
import { useAuth } from '../context/AuthContext'
import { quoteStay, createBooking } from '../services/bookingService'
import { CANCELLATION_POLICIES } from '../utils/constants'
import { formatPrice, formatDate, unitText } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'

// Today as "2026-12-25" on the visitor's own clock (the earliest date they can pick)
function todayText() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function PriceHeader({ property }) {
  return (
    <>
      <p>
        <span className="text-3xl font-bold text-velvet">{formatPrice(property.price)}</span>
        <span className="text-ink/60"> / {property.pricingPeriod}</span>
      </p>
      <p className="mt-1 text-sm text-ink/70">Up to {property.maxGuests} guests</p>
    </>
  )
}

export default function BookingCard({ property }) {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()

  const [step, setStep] = useState('dates') // "dates" then "details"
  const [quote, setQuote] = useState(null)
  const [quoteError, setQuoteError] = useState('')
  const [quoting, setQuoting] = useState(false)

  // Dates and guests live in the URL, so a search carries over and a login does not lose them
  const checkIn = params.get('checkIn') || ''
  const checkOut = params.get('checkOut') || ''
  const guests = params.get('guests') || ''
  const today = todayText()

  const setField = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setParams(next, { replace: true })
  }

  // If the new check-in is not before the check-out, clear the check-out
  const changeCheckIn = (value) =>
    setField({ checkIn: value, checkOut: checkOut && checkOut <= value ? '' : checkOut })

  const ready = !!checkIn && !!checkOut && checkOut > checkIn && Number(guests) >= 1

  // Ask the server for the price and availability whenever the choices change
  useEffect(() => {
    if (!ready) {
      setQuote(null)
      setQuoteError('')
      setQuoting(false)
      return
    }

    let ignore = false // an old answer must not replace a newer one
    setQuoting(true)
    setQuoteError('')

    const timer = setTimeout(() => {
      quoteStay({ propertyId: property._id, checkIn, checkOut, guests: Number(guests) })
        .then((res) => { if (!ignore) setQuote(res.quote) })
        .catch((error) => {
          if (!ignore) {
            setQuote(null)
            setQuoteError(getErrorMessage(error))
          }
        })
        .finally(() => { if (!ignore) setQuoting(false) })
    }, 350) // short pause, so we do not ask on every key press

    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [ready, checkIn, checkOut, guests, property._id])

  const submitBooking = async (contact) => {
    try {
      const res = await createBooking({
        propertyId: property._id,
        checkIn,
        checkOut,
        guests: Number(guests),
        ...contact,
      })
      updateUser(res.user) // the profile may have a new phone number
      toast.success('Booking request sent!')
      navigate(`/bookings/${res.booking._id}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
      if (error.response?.data?.code === 'NOT_AVAILABLE') setStep('dates')
    }
  }

  const goBook = () => {
    if (!user) {
      navigate('/login', { state: { from: location } }) // we come back here with the dates
      return
    }
    setStep('details')
  }

  // Owners and admins cannot book
  if (user && user.role !== 'customer') {
    return (
      <div>
        <PriceHeader property={property} />
        <div className="mt-5 rounded-xl bg-tint p-4 text-sm">
          You are logged in as {user.role === 'owner' ? 'an owner' : 'an admin'}. Use a customer account to book a space.
        </div>
      </div>
    )
  }

  /* ---------- Step 2: confirm details ---------- */
  if (step === 'details' && quote) {
    return (
      <div>
        <PriceHeader property={property} />

        <div className="mt-4 rounded-xl bg-tint p-4 text-sm">
          <p className="font-semibold">
            {formatDate(checkIn)} to {formatDate(checkOut)}
          </p>
          <p>
            {Number(guests)} {Number(guests) === 1 ? 'guest' : 'guests'} · Estimated total{' '}
            {formatPrice(quote.totalAmount)}
          </p>
          <button
            type="button"
            onClick={() => setStep('dates')}
            className="mt-1 text-xs font-medium text-velvet hover:underline"
          >
            Change dates
          </button>
        </div>

        <h3 className="mt-5 font-display text-lg font-bold">Confirm your details</h3>
        <p className="mt-1 text-xs text-ink/60">
          The owner sees your phone number and email only after they confirm your booking. You can change them here
          for this booking.
        </p>

        <div className="mt-4">
          <ContactForm
            defaults={{ name: user.name, phone: user.phone, email: user.email }}
            submitLabel="Send booking request"
            onSubmit={submitBooking}
            onBack={() => setStep('dates')}
            showSaveOption
          />
        </div>
      </div>
    )
  }

  /* ---------- Step 1: dates and price ---------- */
  const policy = quote && CANCELLATION_POLICIES.find((p) => p.value === quote.cancellationPolicy)
  const canContinue = ready && !quoting && quote?.available

  return (
    <div>
      <PriceHeader property={property} />

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium">Check-in</label>
          <input
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => changeCheckIn(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Check-out</label>
          <input
            type="date"
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => setField({ checkOut: e.target.value })}
            className="input"
          />
        </div>
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium">Guests</label>
        <input
          type="number"
          min="1"
          max={property.maxGuests}
          placeholder="1"
          value={guests}
          onChange={(e) => setField({ guests: e.target.value })}
          className="input"
        />
      </div>

      <div className="mt-4 text-sm">
        {!ready && <p className="text-ink/60">Choose your dates and guests to see the price.</p>}
        {ready && quoting && <p className="text-ink/60">Checking price and availability...</p>}
        {ready && !quoting && quoteError && <p className="text-red-500">{quoteError}</p>}

        {ready && !quoting && quote && !quote.available && (
          <p className="rounded-xl bg-red-500/10 p-3 text-red-500">
            These dates are not available. Please try other dates.
          </p>
        )}

        {ready && !quoting && quote?.available && (
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>
                {formatPrice(quote.unitPrice)} × {quote.units} {unitText(quote.pricingPeriod, quote.units)}
              </span>
              <span>{formatPrice(quote.totalAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold">
              <span>Estimated total</span>
              <span>{formatPrice(quote.totalAmount)}</span>
            </div>
            {quote.pricingPeriod === 'month' && (
              <p className="text-xs text-ink/60">Monthly rent is counted for every started 30 days.</p>
            )}
            <p className="text-xs text-ink/60">
              No online payment. This is only an estimate. You agree on payment directly with the owner.
            </p>
            {policy && (
              <p className="text-xs text-ink/60">
                <strong>{policy.label} cancellation.</strong> {policy.text}
              </p>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={goBook}
        disabled={!canContinue}
        className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {user ? 'Continue' : 'Log in to book'}
      </button>
    </div>
  )
}