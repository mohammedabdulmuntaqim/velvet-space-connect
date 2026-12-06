import nodemailer from 'nodemailer'

let transporter

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false, // port 587 uses STARTTLS
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    })
  }
  return transporter
}

// "Velvet Space Connect <me@gmail.com>"  ->  { name, email }
export function parseFrom(from = '') {
  const match = from.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/)
  if (match) return { name: match[1].trim() || 'Velvet Space Connect', email: match[2].trim() }
  return { name: 'Velvet Space Connect', email: from.trim() }
}

// Brevo sends over HTTPS (port 443), which free hosts do not block (they do block SMTP)
async function sendWithBrevo({ to, subject, html, text, replyTo }) {
  const sender = parseFrom(process.env.EMAIL_FROM || process.env.EMAIL_USER)

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
    signal: AbortSignal.timeout(15000), // do not wait forever
  })

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 200)
    throw new Error(`Brevo error ${response.status}: ${detail}`)
  }
}

export default async function sendEmail({ to, subject, html, text, replyTo }) {
  // 1. A Brevo key is set (the live website)
  if (process.env.BREVO_API_KEY) {
    return sendWithBrevo({ to, subject, html, text, replyTo })
  }

  // 2. Development shortcut: no email configured, so print it in the terminal
  if (!process.env.EMAIL_USER && process.env.NODE_ENV !== 'production') {
    console.log(`\n[DEV EMAIL] To: ${to}\nSubject: ${subject}\n${text}\n`)
    return
  }

  // 3. Gmail from your own computer
  await getTransporter().sendMail({ from: process.env.EMAIL_FROM, to, subject, html, text, replyTo })
}