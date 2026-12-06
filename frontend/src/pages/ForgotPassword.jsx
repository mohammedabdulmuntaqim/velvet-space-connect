import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import FormField from '../components/FormField'
import { forgotPasswordRequest, resetPasswordRequest } from '../services/authService'
import { forgotSchema, resetSchema } from '../utils/authSchemas'
import getErrorMessage from '../utils/getErrorMessage'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('') // filled in after step 1
  const [seconds, setSeconds] = useState(0) // countdown before the code can be sent again
  const [showPassword, setShowPassword] = useState(false)

  const emailForm = useForm({ resolver: zodResolver(forgotSchema) })
  const resetForm = useForm({ resolver: zodResolver(resetSchema) })

  // Safety net: if a browser still puts an email into the code box, clear it at once
  const codeText = resetForm.watch('otp')
  useEffect(() => {
    if (codeText && codeText.includes('@')) resetForm.setValue('otp', '')
  }, [codeText])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  // Step 1: ask for a code
  const sendCode = async (data) => {
    try {
      await forgotPasswordRequest(data.email)
      setEmail(data.email)
      setSeconds(60)
      toast.success('If an account exists for this email, we sent a code.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const resend = async () => {
    try {
      await forgotPasswordRequest(email)
      setSeconds(60)
      toast.success('If an account exists for this email, we sent a new code.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  // Step 2: the code and the new password
  const changePassword = async (data) => {
    try {
      await resetPasswordRequest({ email, otp: data.otp, password: data.password })
      toast.success('Password changed. Please log in with your new password.')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const useAnotherEmail = () => {
    setEmail('')
    resetForm.reset()
  }

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 shadow-lg">
        <KeyRound size={36} className="text-velvet" />

        {!email ? (
          <>
            <h1 className="mt-3 font-display text-3xl font-bold">Forgot your password?</h1>
            <p className="mt-1 text-sm text-ink/60">
              Enter your email and we will send you a 6-digit code.
            </p>

            <form onSubmit={emailForm.handleSubmit(sendCode)} className="mt-6 space-y-4" noValidate>
              <FormField label="Email" error={emailForm.formState.errors.email?.message}>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="input"
                  {...emailForm.register('email')}
                />
              </FormField>

              <button
                type="submit"
                disabled={emailForm.formState.isSubmitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {emailForm.formState.isSubmitting ? 'Sending...' : 'Send code'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-3 font-display text-3xl font-bold">Set a new password</h1>
            <p className="mt-1 text-sm text-ink/60">
              If <span className="font-semibold">{email}</span> has an account, we sent a code. It expires in 10 minutes.
            </p>

            <form onSubmit={resetForm.handleSubmit(changePassword)} className="mt-6 space-y-4" noValidate>
              <FormField label="Verification code" error={resetForm.formState.errors.otp?.message}>
                <input
                  name="otp"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="123456"
                  className="input text-center text-2xl tracking-[0.5em]"
                  {...resetForm.register('otp')}
                />
              </FormField>

              {/* Invisible. It tells the browser which account this new password is for,
                  so it stops putting the email into the code box above. */}
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={email}
                readOnly
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
              />

              <FormField label="New password" error={resetForm.formState.errors.password?.message}>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters, letters and numbers"
                    className="input pr-11"
                    {...resetForm.register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/60"
                    aria-label="Show or hide password"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </FormField>

              <FormField label="Confirm new password" error={resetForm.formState.errors.confirmPassword?.message}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  className="input"
                  {...resetForm.register('confirmPassword')}
                />
              </FormField>

              <button
                type="submit"
                disabled={resetForm.formState.isSubmitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {resetForm.formState.isSubmitting ? 'Changing...' : 'Change password'}
              </button>
            </form>

            <div className="mt-5 space-y-2 text-center text-sm">
              {seconds > 0 ? (
                <p className="text-ink/70">Send the code again in {seconds}s</p>
              ) : (
                <button onClick={resend} className="font-semibold text-velvet hover:underline">
                  Send the code again
                </button>
              )}
              <div>
                <button onClick={useAnotherEmail} className="text-ink/70 hover:underline">
                  Use a different email
                </button>
              </div>
            </div>
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink/70">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-velvet hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  )
}