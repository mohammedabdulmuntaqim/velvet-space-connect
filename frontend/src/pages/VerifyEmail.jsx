import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormField'
import { otpSchema } from '../utils/authSchemas'
import getErrorMessage from '../utils/getErrorMessage'

export default function VerifyEmail() {
  const { user, verifyEmail, resendOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email // passed from Register or Login
  const [seconds, setSeconds] = useState(60) // resend countdown

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(otpSchema) })

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  if (user) return <Navigate to="/" replace />
  if (!email) return <Navigate to="/login" replace />

  const onSubmit = async (data) => {
    try {
      await verifyEmail({ email, otp: data.otp })
      toast.success('Email verified. Welcome to Velvet Space Connect!')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleResend = async () => {
    try {
      await resendOtp(email)
      toast.success('A new code was sent')
      setSeconds(60)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 text-center shadow-lg">
        <MailCheck size={40} className="mx-auto text-velvet" />
        <h1 className="mt-3 font-display text-3xl font-bold">Check your email</h1>
        <p className="mt-2 text-sm text-ink/70">
          We sent a 6-digit code to <span className="font-semibold">{email}</span>. It expires in 10 minutes.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 text-left" noValidate>
          <FormField label="Verification code" error={errors.otp?.message}>
            <input
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="123456"
              className="input text-center text-2xl tracking-[0.5em]"
              {...register('otp')}
            />
          </FormField>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
            {isSubmitting ? 'Verifying...' : 'Verify and continue'}
          </button>
        </form>

        <div className="mt-5 text-sm text-ink/70">
          {seconds > 0 ? (
            <p>Resend code in {seconds}s</p>
          ) : (
            <button onClick={handleResend} className="font-semibold text-velvet hover:underline">
              Resend code
            </button>
          )}
        </div>
      </div>
    </div>
  )
}