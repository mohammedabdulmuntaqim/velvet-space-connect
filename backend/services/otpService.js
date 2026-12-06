import crypto from 'crypto'
import Otp from '../models/Otp.js'
import AppError from '../utils/AppError.js'
import sendEmail from '../utils/sendEmail.js'
import { escapeHtml } from '../utils/emailTemplates.js'

const OTP_MINUTES = 10
const MAX_ATTEMPTS = 5
const RESEND_SECONDS = 60

// The wording depends on what the code is for
const COPY = {
  verify_email: {
    subject: 'Your Velvet Space Connect verification code',
    line: 'your verification code is',
  },
  reset_password: {
    subject: 'Reset your Velvet Space Connect password',
    line: 'your password reset code is',
  },
}

const hashOtp = (otp) =>
  crypto.createHmac('sha256', process.env.OTP_SECRET).update(otp).digest('hex')

export async function sendOtp(user, purpose) {
  // Cooldown: stop people spamming the resend button
  const existing = await Otp.findOne({ user: user._id, purpose })
  if (existing) {
    const wait = RESEND_SECONDS - Math.floor((Date.now() - existing.lastSentAt) / 1000)
    if (wait > 0) {
      throw new AppError(`Please wait ${wait}s before requesting a new code`, 429, 'OTP_COOLDOWN')
    }
  }

  const otp = String(crypto.randomInt(100000, 1000000)) // random 6 digits

  await Otp.findOneAndUpdate(
    { user: user._id, purpose },
    {
      otpHash: hashOtp(otp),
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
    },
    { upsert: true }
  )

  const copy = COPY[purpose]
  const first = user.name.split(' ')[0]

  await sendEmail({
    to: user.email,
    subject: copy.subject,
    text: `Hi ${first}, ${copy.line} ${otp}. It expires in ${OTP_MINUTES} minutes. If you didn't request it, ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border-radius:12px;background:#F8F5EF;color:#101C2C">
        <h2 style="color:#6C3B83;margin:0 0 12px">Velvet Space Connect</h2>
        <p>Hi ${escapeHtml(first)}, ${copy.line}:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:16px 0">${otp}</p>
        <p style="font-size:13px">It expires in ${OTP_MINUTES} minutes. If you didn't request this, you can ignore this email.</p>
      </div>`,
  })
}

export async function verifyOtp(user, purpose, otp) {
  const record = await Otp.findOne({ user: user._id, purpose })

  if (!record || record.expiresAt < new Date()) {
    throw new AppError('Code expired or not found. Request a new one.', 400, 'OTP_EXPIRED')
  }
  if (record.attempts >= MAX_ATTEMPTS) {
    await record.deleteOne()
    throw new AppError('Too many wrong attempts. Request a new code.', 429, 'OTP_LOCKED')
  }

  const a = Buffer.from(hashOtp(otp))
  const b = Buffer.from(record.otpHash)
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b)

  if (!matches) {
    record.attempts += 1
    await record.save()
    throw new AppError('Incorrect code', 400, 'OTP_INVALID')
  }

  await record.deleteOne() // a code works only once
}