const BRAND = { navy: '#101C2C', velvet: '#6C3B83', cream: '#F8F5EF' }

// Names and texts typed by users must never be able to inject HTML into an email
export const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
  )

const firstName = (name) => String(name || 'there').split(' ')[0]
const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`
const siteUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '')

// Booking dates are stored as midnight UTC: "25 Dec 2026"
export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

// One simple branded layout for every email
function layout({ heading, intro, rows = [], notes = [], buttonText, buttonPath }) {
  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b7280;font-size:14px">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;font-size:14px;font-weight:600">${escapeHtml(value)}</td></tr>`
    )
    .join('')

  const noteHtml = notes
    .map((note) => `<p style="margin:14px 0 0;font-size:13px;color:#6b7280">${escapeHtml(note)}</p>`)
    .join('')

  const buttonHtml = buttonText
    ? `<p style="margin:24px 0 0"><a href="${siteUrl()}${buttonPath}" style="display:inline-block;background:${BRAND.velvet};color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600">${escapeHtml(buttonText)}</a></p>`
    : ''

  const html = `
    <div style="background:${BRAND.cream};padding:24px;font-family:Arial,sans-serif;color:${BRAND.navy}">
      <div style="max-width:520px;margin:auto;background:#ffffff;border-radius:16px;padding:28px">
        <p style="margin:0 0 16px;font-weight:700;color:${BRAND.velvet}">Velvet Space Connect</p>
        <h2 style="margin:0 0 12px;font-size:22px">${escapeHtml(heading)}</h2>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5">${escapeHtml(intro)}</p>
        ${rows.length ? `<table style="border-collapse:collapse">${tableRows}</table>` : ''}
        ${noteHtml}
        ${buttonHtml}
      </div>
    </div>`

  const text = [
    heading,
    '',
    intro,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(notes.length ? ['', ...notes] : []),
    ...(buttonText ? ['', `${buttonText}: ${siteUrl()}${buttonPath}`] : []),
  ].join('\n')

  return { html, text }
}

/* ---------- Booking emails. They never contain phone numbers. ---------- */

const PAYMENT_NOTE =
  'No online payment is taken. The total is only an estimate, and payment is agreed directly with the owner.'

const bookingRows = (b) => [
  ['Property', b.propertyTitle],
  ['Check-in', formatDate(b.checkIn)],
  ['Check-out', formatDate(b.checkOut)],
  ['Guests', String(b.guests)],
  ['Estimated total', money(b.totalAmount)],
  ['Reference', b.reference],
]

// "b" is the booking, "who" is the person receiving the email
const KINDS = {
  requested_customer: (b, who) => ({
    subject: `Booking request sent: ${b.propertyTitle}`,
    heading: 'Your booking request was sent',
    intro: `Hi ${firstName(who.name)}, we sent your request to the owner. You will see the update on the website and in your email as soon as they reply.`,
    notes: [PAYMENT_NOTE],
    buttonText: 'View booking',
    buttonPath: `/bookings/${b._id}`,
  }),
  requested_owner: (b, who) => ({
    subject: `New booking request: ${b.propertyTitle}`,
    heading: 'You have a new booking request',
    intro: `Hi ${firstName(who.name)}, ${b.customerContact.name} would like to book ${b.propertyTitle}. Please accept or reject the request.`,
    notes: [],
    buttonText: 'Review request',
    buttonPath: '/owner/bookings',
  }),
  confirmed_customer: (b, who) => ({
    subject: `Booking confirmed: ${b.propertyTitle}`,
    heading: 'Your booking is confirmed',
    intro: `Good news, ${firstName(who.name)}! ${b.ownerContact?.name || 'The owner'} confirmed your booking.`,
    notes: ['Open the booking to see the address and the contact options.', PAYMENT_NOTE],
    buttonText: 'View booking',
    buttonPath: `/bookings/${b._id}`,
  }),
  confirmed_owner: (b, who) => ({
    subject: `You confirmed a booking: ${b.propertyTitle}`,
    heading: 'Booking confirmed',
    intro: `Hi ${firstName(who.name)}, you confirmed the booking of ${b.customerContact.name}.`,
    notes: ["Open the booking to see the guest's contact options."],
    buttonText: 'View booking',
    buttonPath: `/bookings/${b._id}`,
  }),
  rejected_customer: (b, who) => ({
    subject: `Booking request not accepted: ${b.propertyTitle}`,
    heading: 'Your request was not accepted',
    intro: `Hi ${firstName(who.name)}, the owner could not accept this request. You can look for another space.`,
    notes: b.rejectionReason ? [`Reason: ${b.rejectionReason}`] : [],
    buttonText: 'Find another space',
    buttonPath: '/explore',
  }),
  cancelled_customer: (b, who) => ({
    subject: `Booking cancelled: ${b.propertyTitle}`,
    heading: 'Your booking was cancelled',
    intro: `Hi ${firstName(who.name)}, this booking was cancelled by the owner.`,
    notes: b.cancelReason ? [`Reason: ${b.cancelReason}`] : [],
    buttonText: 'View booking',
    buttonPath: `/bookings/${b._id}`,
  }),
  cancelled_owner: (b, who) => ({
    subject: `Booking cancelled: ${b.propertyTitle}`,
    heading: 'A booking was cancelled',
    intro: `Hi ${firstName(who.name)}, ${b.customerContact.name} cancelled their booking.`,
    notes: b.cancelReason ? [`Reason: ${b.cancelReason}`] : [],
    buttonText: 'View booking',
    buttonPath: `/bookings/${b._id}`,
  }),
}

export function bookingEmail(kind, booking, recipient) {
  const content = KINDS[kind](booking, recipient)
  const { html, text } = layout({ ...content, rows: bookingRows(booking) })
  return { subject: content.subject, html, text }
}

/* ---------- Account emails ---------- */

export function welcomeEmail(user) {
  const owner = user.role === 'owner'
  const { html, text } = layout({
    heading: `Welcome, ${firstName(user.name)}!`,
    intro: owner
      ? 'Your owner account is ready. Add your first property and start receiving booking requests.'
      : 'Your account is ready. Explore villas, farm houses, cabins and more, and book directly with the owner.',
    buttonText: owner ? 'Add a property' : 'Explore spaces',
    buttonPath: owner ? '/owner/properties/new' : '/explore',
  })
  return { subject: 'Welcome to Velvet Space Connect', html, text }
}

export function passwordChangedEmail(user) {
  const { html, text } = layout({
    heading: 'Your password was changed',
    intro: `Hi ${firstName(user.name)}, the password of your account was just changed. If this was you, no action is needed. If it was not you, reset your password now.`,
    buttonText: 'Reset password',
    buttonPath: '/forgot-password',
  })
  return { subject: 'Your Velvet Space Connect password was changed', html, text }
}

/* ---------- Listing and account emails (Phase 9) ---------- */

export function listingEmail(kind, property, owner) {
  const first = firstName(owner.name)
  const rows = [
    ['Property', property.title],
    ['Location', `${property.city}, ${property.state}`],
  ]

  const CONTENT = {
    approved: {
      subject: `Your listing is live: ${property.title}`,
      heading: 'Your listing was approved',
      intro: `Hi ${first}, ${property.title} is now live and guests can send booking requests.`,
      notes: [],
      buttonText: 'View listing',
      buttonPath: `/property/${property._id}`,
    },
    rejected: {
      subject: `Your listing needs changes: ${property.title}`,
      heading: 'Your listing was not approved',
      intro: `Hi ${first}, ${property.title} was not approved yet.`,
      notes: [
        ...(property.rejectionReason ? [`Reason: ${property.rejectionReason}`] : []),
        'Edit the listing to fix this, and it will be reviewed again.',
      ],
      buttonText: 'Edit listing',
      buttonPath: `/owner/properties/${property._id}/edit`,
    },
    removed: {
      subject: `Your listing was removed: ${property.title}`,
      heading: 'Your listing was removed',
      intro: `Hi ${first}, an administrator removed ${property.title} from Velvet Space Connect.`,
      notes: ['If you think this is a mistake, please contact us.'],
      buttonText: 'Go to dashboard',
      buttonPath: '/owner/dashboard',
    },
  }

  const content = CONTENT[kind]
  const { html, text } = layout({ ...content, rows })
  return { subject: content.subject, html, text }
}

export function accountStatusEmail(user, suspended, reason) {
  const first = firstName(user.name)

  const content = suspended
    ? {
        subject: 'Your Velvet Space Connect account was suspended',
        heading: 'Your account was suspended',
        intro: `Hi ${first}, your account has been suspended, so you cannot log in for now.`,
        notes: [
          ...(reason ? [`Reason: ${reason}`] : []),
          'If you think this is a mistake, please contact us.',
        ],
      }
    : {
        subject: 'Your Velvet Space Connect account is active again',
        heading: 'Your account is active again',
        intro: `Hi ${first}, your account is active again and you can log in.`,
        notes:
          user.role === 'owner'
            ? ['Your listings stay hidden. Open your dashboard and use Show to publish them again.']
            : [],
        buttonText: 'Log in',
        buttonPath: '/login',
      }

  const { html, text } = layout(content)
  return { subject: content.subject, html, text }
}

/* ---------- Automatic cancellation (Phase 10) ---------- */

export function systemCancelEmail(booking, recipient) {
  const { html, text } = layout({
    heading: 'Your booking was cancelled',
    intro: `Hi ${firstName(recipient.name)}, this booking was cancelled automatically.`,
    rows: bookingRows(booking),
    notes: [booking.cancelReason, 'You can look for another space and send a new request.'].filter(Boolean),
    buttonText: 'Find another space',
    buttonPath: '/explore',
  })

  return { subject: `Booking cancelled: ${booking.propertyTitle}`, html, text }
}