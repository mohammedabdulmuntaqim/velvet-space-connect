import AppError from '../utils/AppError.js'
import sendEmail from '../utils/sendEmail.js'
import { escapeHtml } from '../utils/emailTemplates.js'

export async function sendContactMessage({ name, email, subject, message }) {
  const to = process.env.CONTACT_EMAIL || process.env.EMAIL_USER

  if (!to && process.env.NODE_ENV === 'production') {
    throw new AppError('The contact form is not set up yet. Please try again later.', 503, 'CONTACT_NOT_CONFIGURED')
  }

  // A subject must stay on one line
  const cleanSubject = String(subject || 'New message').replace(/[\r\n]+/g, ' ')

  try {
    await sendEmail({
      to: to || 'team@localhost', // in development the email is only printed in the terminal
      replyTo: email, // pressing Reply answers the visitor
      subject: `Contact form: ${cleanSubject}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
             <p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    })
  } catch (error) {
    console.error('Contact email failed:', error.message)
    throw new AppError('We could not send your message right now. Please try again later.', 502, 'EMAIL_FAILED')
  }
}