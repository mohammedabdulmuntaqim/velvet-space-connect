import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import FormField from './FormField'
import PhoneInput from './PhoneInput'
import { contactSchema } from '../utils/contactSchema'

// defaults = { name, phone, email } taken from the profile. Phone is a full number like "+919566525222".
export default function ContactForm({ defaults, submitLabel, onSubmit, onBack, showSaveOption = false }) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: defaults.name || '',
      phone: defaults.phone || '',
      whatsappSame: true,
      whatsapp: '',
      email: defaults.email || '',
      saveToProfile: !defaults.phone, // ticked by default when the profile has no phone yet
    },
  })

  const whatsappSame = watch('whatsappSame')
  const phoneChanged = (watch('phone') || '') !== (defaults.phone || '')

  const submit = async (data) => {
    await onSubmit({
      name: data.name,
      phone: data.phone,
      whatsapp: data.whatsappSame ? undefined : data.whatsapp, // empty means "same as phone"
      email: data.email,
      saveToProfile: showSaveOption && phoneChanged ? data.saveToProfile : false,
    })
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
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

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-velvet" {...register('whatsappSame')} />
        WhatsApp number is the same as my phone number
      </label>

      {!whatsappSame && (
        <FormField label="WhatsApp number" error={errors.whatsapp?.message}>
          <Controller
            name="whatsapp"
            control={control}
            render={({ field }) => <PhoneInput value={field.value} onChange={field.onChange} />}
          />
        </FormField>
      )}

      <FormField label="Email" error={errors.email?.message}>
        <input type="email" className="input" {...register('email')} />
      </FormField>

      {showSaveOption && phoneChanged && (
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-velvet" {...register('saveToProfile')} />
          Save this phone number to my profile
        </label>
      )}

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
        {isSubmitting ? 'Please wait...' : submitLabel}
      </button>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="w-full text-center text-sm font-medium text-velvet hover:underline"
        >
          Back
        </button>
      )}
    </form>
  )
}