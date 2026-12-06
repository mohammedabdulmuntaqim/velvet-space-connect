import { Link } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import FormField from '../components/FormField'
import PhoneInput from '../components/PhoneInput'
import { useAuth } from '../context/AuthContext'
import { updateProfileRequest } from '../services/authService'
import { profileSchema } from '../utils/authSchemas'
import getErrorMessage from '../utils/getErrorMessage'

export default function Profile() {
  const { user, updateUser } = useAuth()

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone || '' },
  })

  const onSubmit = async (data) => {
    // Owners must stay reachable. A customer who saved a phone cannot clear it.
    const phoneRequired = user.role === 'owner' || !!user.phone
    if (phoneRequired && !data.phone) {
      setError('phone', { message: 'Phone number is required' })
      return
    }

    try {
      const res = await updateProfileRequest({ name: data.name, phone: data.phone || undefined })
      updateUser(res.user) // the navbar shows the new name at once
      reset({ name: res.user.name, phone: res.user.phone || '' })
      toast.success('Profile updated')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page max-w-xl py-10">
      <h1 className="font-display text-4xl font-bold">Profile settings</h1>
      <p className="mt-2 text-ink/70">Keep your details up to date.</p>
      {user.isDemo && (
        <p className="mt-4 rounded-xl bg-tint p-3 text-sm">
          This is a demo account. Its details and password cannot be changed.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5 rounded-2xl bg-surface p-6 shadow-md" noValidate>
        <FormField label="Full name" error={errors.name?.message}>
          <input className="input" {...register('name')} />
        </FormField>

        <FormField label="Phone number" error={errors.phone?.message}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => <PhoneInput value={field.value} onChange={field.onChange} />}
          />
        </FormField>
        {user.role !== 'owner' && !user.phone && (
          <p className="-mt-3 text-xs text-ink/60">
            Optional. You will be asked for it when you book, and you can save it from there too.
          </p>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input className="input opacity-70" value={user.email} disabled readOnly />
          <p className="mt-1 text-xs text-ink/60">This is your login, so it cannot be changed here.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-ink/60">Account type</p>
            <p className="font-medium capitalize">{user.role}</p>
          </div>
          <div>
            <p className="text-ink/60">Member since</p>
            <p className="font-medium">{new Date(user.createdAt).getFullYear()}</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={!isDirty || isSubmitting || user.isDemo}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink/70">
        Want a new password?{' '}
        <Link to="/forgot-password" className="font-semibold text-velvet hover:underline">
          Reset your password
        </Link>
      </p>
    </div>
  )
}