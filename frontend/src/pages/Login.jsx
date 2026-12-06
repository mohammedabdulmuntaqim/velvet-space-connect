import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormField'
import { loginSchema } from '../utils/authSchemas'
import getErrorMessage from '../utils/getErrorMessage'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) })

  // If a protected page sent us here, go back there after login
  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : '/'

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (data) => {
    try {
      const loggedInUser = await login(data)
      toast.success(`Welcome back, ${loggedInUser.name.split(' ')[0]}!`)
      navigate(redirectTo, { replace: true })
        } catch (error) {
      // Password was right but the email isn't verified yet
      if (error.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        toast('Please verify your email first')
        navigate('/verify-email', { state: { email: data.email } })
        return
      }
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 shadow-lg">
        <h1 className="font-display text-3xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-ink/60">Log in to continue to Velvet Space Connect.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <FormField label="Email" error={errors.email?.message}>
            <input type="email" placeholder="you@example.com" className="input" {...register('email')} />
          </FormField>

          <FormField label="Password" error={errors.password?.message}>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Your password"
                className="input pr-11"
                {...register('password')}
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

          <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-velvet hover:underline">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
            <LogIn size={18} /> {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          New here?{' '}
          <Link to="/register" className="font-semibold text-velvet hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}