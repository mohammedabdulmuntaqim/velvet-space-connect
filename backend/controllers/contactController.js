import { sendContactMessage } from '../services/contactService.js'

export const send = async (req, res) => {
  // The hidden box was filled in: a bot. Answer "thanks" and send nothing.
  if (req.body.website) {
    return res.json({ success: true, message: 'Thank you! We will reply by email soon.' })
  }

  await sendContactMessage(req.body)
  res.json({ success: true, message: 'Thank you! We will reply by email soon.' })
}