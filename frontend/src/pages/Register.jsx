import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormField'
import PhoneInput from '../components/PhoneInput'
import { registerSchema } from '../utils/authSchemas'
import getErrorMessage from '../utils/getErrorMessage'

const roleOptions = [
  { value: 'customer', title: 'Customer', text: 'I want to book spaces' },
  { value: 'owner', title: 'Owner', text: 'I want to list my property' },
]

export default function Register() {
  const { user, register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'customer', phone: '' },
  })

  const selectedRole = watch('role') // re-renders when the role changes

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (data) => {
    const { confirmPassword, ...payload } = data // the backend does not need this
    // Customers are not asked for a phone number at registration
    if (payload.role !== 'owner' || !payload.phone) delete payload.phone

    try {
      const email = await registerUser(payload)
      toast.success('We sent a 6-digit code to your email')
      navigate('/verify-email', { state: { email } })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page flex justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl bg-surface p-8 shadow-lg">
        <h1 className="font-display text-3xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-ink/60">Join as a customer or a property owner.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          {/* Role cards */}
          <div className="grid grid-cols-2 gap-3">
            {roleOptions.map((opt) => (
              <label
                key={opt.value}
                className={`cursor-pointer rounded-xl border-2 p-3 text-center transition ${
                  selectedRole === opt.value
                    ? 'border-velvet bg-tint'
                    : 'border-ink/15 hover:border-velvet/50'
                }`}
              >
                <input type="radio" value={opt.value} className="sr-only" {...register('role')} />
                <p className="font-semibold">{opt.title}</p>
                <p className="text-xs text-ink/60">{opt.text}</p>
              </label>
            ))}
          </div>

          <FormField label="Full name" error={errors.name?.message}>
            <input placeholder="Your name" className="input" {...register('name')} />
          </FormField>

          <FormField label="Email" error={errors.email?.message}>
            <input type="email" placeholder="you@example.com" className="input" {...register('email')} />
          </FormField>

          {selectedRole === 'owner' && (
            <FormField label="Phone number" error={errors.phone?.message}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => <PhoneInput value={field.value} onChange={field.onChange} />}
              />
            </FormField>
          )}

          <FormField label="Password" error={errors.password?.message}>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 8 characters, letters and numbers"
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

          <FormField label="Confirm password" error={errors.confirmPassword?.message}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Repeat password"
              className="input"
              {...register('confirmPassword')}
            />
          </FormField>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
            <UserPlus size={18} /> {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-velvet hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}