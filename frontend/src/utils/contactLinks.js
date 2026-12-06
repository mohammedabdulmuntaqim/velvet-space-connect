const digitsOnly = (phone) => String(phone || '').replace(/\D/g, '')

// "+919566525222" -> tel:+919566525222
export const callLink = (phone) => `tel:${phone}`

// "+919566525222" -> https://wa.me/919566525222?text=...   (no +, no spaces)
// Click-to-Chat only OPENS WhatsApp with the message typed. The person still presses send.
export const whatsappLink = (phone, message) =>
  `https://wa.me/${digitsOnly(phone)}?text=${encodeURIComponent(message)}`

export const emailLink = (email, subject, body) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`