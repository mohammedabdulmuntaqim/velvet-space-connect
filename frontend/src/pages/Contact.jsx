import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { sendContactMessage } from '../services/contactService'
import { SITE } from '../utils/siteInfo'
import getErrorMessage from '../utils/getErrorMessage'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60),
  email: z.string().trim().email('Enter a valid email'),
  subject: z.string().trim().max(100),
  message: z
    .string()
    .trim()
    .min(10, 'Please write a little more')
    .max(1500, 'Please keep it under 1500 characters'),
  website: z.string(), // the hidden trap box. It must stay empty.
})

export default function Contact() {
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  })

  useEffect(() => {
    document.title = `Contact | ${SITE.name}`
  }, [])

  // A logged-in person does not need to type their name and email again
  useEffect(() => {
    if (user) reset({ name: user.name, email: user.email, subject: '', message: '', website: '' })
  }, [user?._id])

  const onSubmit = async (data) => {
    try {
      const res = await sendContactMessage({ ...data, subject: data.subject || undefined })
      toast.success(res.message)
      reset({ name: data.name, email: data.email, subject: '', message: '', website: '' })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page max-w-5xl py-12">
      <h1 className="font-display text-4xl font-bold">Contact us</h1>
      <p className="mt-2 text-ink/70">Questions, feedback, or a problem? Send us a message.</p>

      <div className="mt-10 grid gap-8 md:grid-cols-5">
        <div className="space-y-5 md:col-span-2">
          {SITE.supportEmail && (
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 shrink-0 text-velvet" size={20} />
              <div>
                <p className="font-semibold">Email</p>
                <a href={`mailto:${SITE.supportEmail}`} className="text-sm text-velvet hover:underline">
                  {SITE.supportEmail}
                </a>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 shrink-0 text-velvet" size={20} />
            <div>
              <p className="font-semibold">When we reply</p>
              <p className="text-sm text-ink/70">We answer by email, usually within one or two working days.</p>
            </div>
          </div>
          <p className="text-sm text-ink/60">
            Need to reach a host about a booking? Use the contact buttons on your booking page. They appear when the
            booking is confirmed.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl bg-surface p-6 shadow-md md:col-span-3"
          noValidate
        >
          <FormField label="Your name" error={errors.name?.message}>
            <input className="input" {...register('name')} />
          </FormField>

          <FormField label="Your email" error={errors.email?.message}>
            <input type="email" className="input" {...register('email')} />
          </FormField>

          <FormField label="Subject (optional)" error={errors.subject?.message}>
            <input className="input" {...register('subject')} />
          </FormField>

          <FormField label="Message" error={errors.message?.message}>
            <textarea rows={6} className="input" {...register('message')} />
          </FormField>

          {/* Hidden from people. A bot that fills it in is ignored by the server. */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register('website')}
          />

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  )
}