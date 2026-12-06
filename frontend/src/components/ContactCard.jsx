import { Phone, MessageCircle, Mail } from 'lucide-react'
import { formatDate } from '../utils/format'
import { formatPhone } from '../utils/phone'
import { callLink, whatsappLink, emailLink } from '../utils/contactLinks'

// The message that is already typed when WhatsApp or the email app opens
function buildMessage(booking, role) {
  const checkIn = formatDate(booking.checkIn)
  const checkOut = formatDate(booking.checkOut)

  if (role === 'customer') {
    return (
      `Hi ${booking.ownerContact.name}, this is ${booking.customerContact.name}. ` +
      `I have a confirmed booking for ${booking.propertyTitle} (reference ${booking.reference}), ` +
      `check-in ${checkIn} and check-out ${checkOut}. Could you share the check-in details? Thank you!`
    )
  }

  return (
    `Hi ${booking.customerContact.name}, this is ${booking.ownerContact.name}. ` +
    `Your booking for ${booking.propertyTitle} (reference ${booking.reference}) is confirmed, ` +
    `check-in ${checkIn} and check-out ${checkOut}. Please message me if you have any questions.`
  )
}

// role is "customer" or "owner". It shows the OTHER person's details.
export default function ContactCard({ booking, role }) {
  const other = role === 'customer' ? booking.ownerContact : booking.customerContact
  const me = role === 'customer' ? booking.customerContact : booking.ownerContact

  // The server sends these details only while the booking is Confirmed
  if (!other?.phone || !me?.name) return null

  const message = buildMessage(booking, role)
  const subject = `Booking ${booking.reference}: ${booking.propertyTitle}`
  const hasOwnWhatsapp = other.whatsapp && other.whatsapp !== other.phone

  return (
    <section className="mt-6 rounded-2xl bg-surface p-5 shadow-md">
      <h2 className="font-display text-xl font-bold">
        {role === 'customer' ? 'Contact the owner' : 'Contact the guest'}
      </h2>
      <p className="mt-1 text-sm text-ink/70">{other.name}</p>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-ink/60">Phone</dt>
          <dd className="font-medium">{formatPhone(other.phone)}</dd>
        </div>
        {hasOwnWhatsapp && (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">WhatsApp</dt>
            <dd className="font-medium">{formatPhone(other.whatsapp)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-ink/60">Email</dt>
          <dd className="break-all text-right font-medium">{other.email}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-3">
        <a href={callLink(other.phone)} className="btn-outline">
          <Phone size={18} /> Call
        </a>
        <a
          href={whatsappLink(other.whatsapp || other.phone, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          <MessageCircle size={18} /> WhatsApp
        </a>
        <a href={emailLink(other.email, subject, message)} className="btn-outline">
          <Mail size={18} /> Email
        </a>
      </div>

      <p className="mt-3 text-xs text-ink/60">WhatsApp opens with the message ready. You press send.</p>
    </section>
  )
}