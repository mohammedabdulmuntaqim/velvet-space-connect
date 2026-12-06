import Notification from '../models/Notification.js'
import User from '../models/User.js'
import sendEmail from '../utils/sendEmail.js'
import {
  bookingEmail, welcomeEmail, passwordChangedEmail, listingEmail, accountStatusEmail,
  systemCancelEmail, formatDate,
} from '../utils/emailTemplates.js'

// The notice and the email run separately. A failure is only logged, so it can
// never stop the other one, and it can never break the booking that caused it.
async function deliver({ user, notification, email }) {
  if (!user) return

  if (notification) {
    try {
      await Notification.create({ user: user._id, ...notification })
    } catch (error) {
      console.error('Notification failed:', error.message)
    }
  }

  if (email) {
    try {
      await sendEmail({ to: user.email, ...email }) // always the verified account email
    } catch (error) {
      console.error('Email failed:', error.message)
    }
  }
}

const mail = (kind, booking, user) => (user ? bookingEmail(kind, booking, user) : null)
const dates = (booking) => `${formatDate(booking.checkIn)} to ${formatDate(booking.checkOut)}`

async function loadPeople(booking) {
  const [customer, owner] = await Promise.all([
    User.findById(booking.customer),
    User.findById(booking.owner),
  ])
  return { customer, owner }
}

/* ---------- Booking events (the booking service calls these without waiting) ---------- */

export async function notifyRequested(booking) {
  try {
    const { customer, owner } = await loadPeople(booking)
    await Promise.all([
      deliver({ user: customer, email: mail('requested_customer', booking, customer) }),
      deliver({
        user: owner,
        notification: {
          type: 'booking_requested',
          title: 'New booking request',
          message: `${booking.customerContact.name} requested ${booking.propertyTitle} (${dates(booking)}).`,
          link: '/owner/bookings',
        },
        email: mail('requested_owner', booking, owner),
      }),
    ])
  } catch (error) {
    console.error('notifyRequested failed:', error.message)
  }
}

export async function notifyConfirmed(booking) {
  try {
    const { customer, owner } = await loadPeople(booking)
    await Promise.all([
      deliver({
        user: customer,
        notification: {
          type: 'booking_confirmed',
          title: 'Booking confirmed',
          message: `Your booking at ${booking.propertyTitle} (${dates(booking)}) is confirmed.`,
          link: `/bookings/${booking._id}`,
        },
        email: mail('confirmed_customer', booking, customer),
      }),
      deliver({ user: owner, email: mail('confirmed_owner', booking, owner) }),
    ])
  } catch (error) {
    console.error('notifyConfirmed failed:', error.message)
  }
}

export async function notifyRejected(booking) {
  try {
    const { customer } = await loadPeople(booking)
    await deliver({
      user: customer,
      notification: {
        type: 'booking_rejected',
        title: 'Request not accepted',
        message: `The owner could not accept your request for ${booking.propertyTitle}.`,
        link: `/bookings/${booking._id}`,
      },
      email: mail('rejected_customer', booking, customer),
    })
  } catch (error) {
    console.error('notifyRejected failed:', error.message)
  }
}

// cancelledBy is "customer" or "owner". The OTHER person is told.
export async function notifyCancelled(booking, cancelledBy) {
  try {
    const { customer, owner } = await loadPeople(booking)

    if (cancelledBy === 'customer') {
      await deliver({
        user: owner,
        notification: {
          type: 'booking_cancelled',
          title: 'Booking cancelled',
          message: `${booking.customerContact.name} cancelled ${booking.propertyTitle} (${dates(booking)}).`,
          link: `/bookings/${booking._id}`,
        },
        email: mail('cancelled_owner', booking, owner),
      })
    } else {
      await deliver({
        user: customer,
        notification: {
          type: 'booking_cancelled',
          title: 'Booking cancelled',
          message: `The owner cancelled ${booking.propertyTitle} (${dates(booking)}).`,
          link: `/bookings/${booking._id}`,
        },
        email: mail('cancelled_customer', booking, customer),
      })
    }
  } catch (error) {
    console.error('notifyCancelled failed:', error.message)
  }
}

/* ---------- Other events ---------- */

export async function notifyReviewReceived({ ownerId, propertyId, propertyTitle, rating }) {
  try {
    const owner = await User.findById(ownerId)
    await deliver({
      user: owner,
      notification: {
        type: 'review_received',
        title: 'New review',
        message: `You received a ${rating}-star review for ${propertyTitle}.`,
        link: `/property/${propertyId}`,
      },
    })
  } catch (error) {
    console.error('notifyReviewReceived failed:', error.message)
  }
}
/* ---------- Admin events (Phase 9) ---------- */

// The owner hears about every approval or rejection
export async function notifyListingDecision(property) {
  try {
    const owner = await User.findById(property.owner)
    const approved = property.status === 'approved'

    await deliver({
      user: owner,
      notification: {
        type: approved ? 'listing_approved' : 'listing_rejected',
        title: approved ? 'Listing approved' : 'Listing needs changes',
        message: (approved
          ? `${property.title} is now live.`
          : `${property.title} was not approved. Reason: ${property.rejectionReason}`
        ).slice(0, 300),
        link: approved ? `/property/${property._id}` : `/owner/properties/${property._id}/edit`,
      },
      email: owner ? listingEmail(approved ? 'approved' : 'rejected', property, owner) : null,
    })
  } catch (error) {
    console.error('notifyListingDecision failed:', error.message)
  }
}

// Every active admin sees that a listing is waiting
export async function notifyAdminsNewListing(property) {
  try {
    const admins = await User.find({ role: 'admin', status: 'active' })

    await Promise.all(
      admins.map((admin) =>
        deliver({
          user: admin,
          notification: {
            type: 'listing_submitted',
            title: 'Listing waiting for approval',
            message: `${property.title} (${property.city}) is waiting for review.`.slice(0, 300),
            link: '/admin/properties',
          },
        })
      )
    )
  } catch (error) {
    console.error('notifyAdminsNewListing failed:', error.message)
  }
}

export async function notifyListingRemoved(property) {
  try {
    const owner = await User.findById(property.owner)

    await deliver({
      user: owner,
      notification: {
        type: 'listing_removed',
        title: 'Listing removed',
        message: `An administrator removed ${property.title}.`.slice(0, 300),
        link: '/owner/dashboard',
      },
      email: owner ? listingEmail('removed', property, owner) : null,
    })
  } catch (error) {
    console.error('notifyListingRemoved failed:', error.message)
  }
}

// An email only: a suspended person cannot log in to see a notice
export async function notifyAccountStatus(user, suspended, reason) {
  try {
    await deliver({ user, email: accountStatusEmail(user, suspended, reason) })
  } catch (error) {
    console.error('notifyAccountStatus failed:', error.message)
  }
}

// The guest hears about a cancellation that nobody chose: an unanswered request or a removed listing
export async function notifyCancelledBySystem(booking) {
  try {
    const customer = await User.findById(booking.customer)

    await deliver({
      user: customer,
      notification: {
        type: 'booking_cancelled',
        title: 'Booking cancelled',
        message: `${booking.propertyTitle} (${dates(booking)}) was cancelled. ${booking.cancelReason}`.slice(0, 300),
        link: `/bookings/${booking._id}`,
      },
      email: customer ? systemCancelEmail(booking, customer) : null,
    })
  } catch (error) {
    console.error('notifyCancelledBySystem failed:', error.message)
  }
}

export const notifyWelcome = (user) => deliver({ user, email: welcomeEmail(user) })
export const notifyPasswordChanged = (user) => deliver({ user, email: passwordChangedEmail(user) })