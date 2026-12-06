import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus, X, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import FormField from './FormField'
import SearchableSelect from './SearchableSelect'
import AiDescriptionHelper from './AiDescriptionHelper'
import { propertySchema } from '../utils/propertySchema'
import {
  CATEGORIES, AMENITIES, PRICING_PERIODS, CANCELLATION_POLICIES, MAX_IMAGES,
} from '../utils/constants'
import { imgUrl } from '../utils/image'

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const OTHER_CITY = '__other__'

const card = 'rounded-2xl bg-surface p-6 shadow-md'

// If an old saved value is not in the list, still show it so nothing looks blank
const withCurrent = (list, value) => (value && !list.includes(value) ? [value, ...list] : list)

// Number boxes work with text, so empty stays empty
const asText = (value) => (value == null ? '' : String(value))

// "initial" is given when editing, and empty when adding
export default function PropertyForm({ initial, onSubmit, submitLabel }) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: initial?.title ?? '',
      category: initial?.category ?? '',
      description: initial?.description ?? '',
      address: initial?.address ?? '',
      city: initial?.city ?? '',
      state: initial?.state ?? '',
      country: initial?.country ?? 'India',
      mapsLink: initial?.mapsLink ?? '',
      price: initial?.price ?? '',
      pricingPeriod: initial?.pricingPeriod ?? 'night',
      maxGuests: asText(initial?.maxGuests),
      bedrooms: asText(initial?.bedrooms),
      bathrooms: asText(initial?.bathrooms),
      cancellationPolicy: initial?.cancellationPolicy ?? 'moderate',
    },
  })

  const [amenities, setAmenities] = useState(initial?.amenities ?? [])
  const [rules, setRules] = useState(initial?.rules ?? [])
  const [ruleText, setRuleText] = useState('')

  // Images: ones already saved, ones the owner removed, and new ones picked now
  const [existing, setExisting] = useState(initial?.images ?? [])
  const [removeIds, setRemoveIds] = useState([])
  const [newFiles, setNewFiles] = useState([]) // [{ file, preview }]
  const [imageError, setImageError] = useState('')

  /* ---------- Country, state, city lists ---------- */
  const [geo, setGeo] = useState(null) // the location data, loaded when this page opens
  const [customCity, setCustomCity] = useState(false)

  useEffect(() => {
    let ignore = false
    import('country-state-city')
      .then((mod) => {
        if (ignore) return
        const lib = mod.Country ? mod : mod.default
        setGeo({ Country: lib.Country, State: lib.State, City: lib.City })
      })
      .catch(() => toast.error('Could not load location lists. Please refresh the page.'))
    return () => { ignore = true }
  }, [])

  const country = watch('country')
  const state = watch('state')
  const city = watch('city')

  // India first, then the rest A to Z
  const countries = useMemo(() => {
    if (!geo) return []
    const all = geo.Country.getAllCountries()
    const india = all.find((c) => c.isoCode === 'IN')
    return india ? [india, ...all.filter((c) => c.isoCode !== 'IN')] : all
  }, [geo])

  const countryIso = countries.find((c) => c.name === country)?.isoCode

  const states = useMemo(() => {
    if (!geo || !countryIso) return []
    return geo.State.getStatesOfCountry(countryIso)
  }, [geo, countryIso])

  const stateIso = states.find((s) => s.name === state)?.isoCode

  const cities = useMemo(() => {
    if (!geo || !countryIso || !stateIso) return []
    const list = geo.City.getCitiesOfState(countryIso, stateIso) ?? []
    return [...new Set(list.map((c) => c.name))].sort()
  }, [geo, countryIso, stateIso])

  // A few small countries have no states in the data. Then we show plain text boxes.
  const noStates = !!geo && !!countryIso && states.length === 0

  const countryOptions = useMemo(
    () => withCurrent(countries.map((c) => c.name), country),
    [countries, country]
  )
  const stateOptions = useMemo(() => withCurrent(states.map((s) => s.name), state), [states, state])
  const cityOptions = useMemo(
    () => withCurrent(cities, city === OTHER_CITY ? '' : city),
    [cities, city]
  )

  /* ---------- Images ---------- */
  const filesRef = useRef([])
  filesRef.current = newFiles
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.preview)), [])

  const toggleAmenity = (name) =>
    setAmenities((list) => (list.includes(name) ? list.filter((a) => a !== name) : [...list, name]))

  const addRule = () => {
    const text = ruleText.trim()
    if (!text) return
    if (rules.length >= 10) return toast.error('You can add up to 10 rules')
    setRules((list) => [...list, text])
    setRuleText('')
  }

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files)
    e.target.value = '' // lets the owner pick the same file again

    const valid = []
    for (const file of picked) {
      if (!ALLOWED.includes(file.type)) {
        toast.error(`${file.name}: only JPG, PNG or WebP images`)
      } else if (file.size > MAX_SIZE) {
        toast.error(`${file.name} is larger than 10 MB`)
      } else {
        valid.push({ file, preview: URL.createObjectURL(file) })
      }
    }

    const room = Math.max(MAX_IMAGES - existing.length - newFiles.length, 0)
    if (valid.length > room) {
      toast.error(`You can have at most ${MAX_IMAGES} images`)
      valid.slice(room).forEach((v) => URL.revokeObjectURL(v.preview))
    }

    setNewFiles((list) => [...list, ...valid.slice(0, room)])
    setImageError('')
  }

  const removeExisting = (publicId) => {
    setExisting((list) => list.filter((img) => img.publicId !== publicId))
    setRemoveIds((ids) => [...ids, publicId])
  }

  const removeNew = (preview) => {
    URL.revokeObjectURL(preview)
    setNewFiles((list) => list.filter((f) => f.preview !== preview))
  }

  const submit = async (data) => {
    if (existing.length + newFiles.length < 1) {
      setImageError('Add at least one image')
      return
    }

    // Files need FormData (multipart), not plain JSON. (An empty mapsLink is sent on purpose: it removes the link.)
    const formData = new FormData()
    Object.entries(data).forEach(([key, value]) => formData.append(key, value))
    formData.append('amenities', JSON.stringify(amenities))
    formData.append('rules', JSON.stringify(rules))
    newFiles.forEach(({ file }) => formData.append('images', file))
    if (initial) formData.append('removeImages', JSON.stringify(removeIds))

    await onSubmit(formData)
  }

  const totalImages = existing.length + newFiles.length

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      {/* Basics */}
      <section className={`${card} space-y-4`}>
        <h2 className="font-display text-xl font-bold">Basic details</h2>
        <FormField label="Title" error={errors.title?.message}>
          <input className="input" placeholder="Lakeview Farm House" {...register('title')} />
        </FormField>
        <FormField label="Category" error={errors.category?.message}>
          <select className="input" {...register('category')}>
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.singular}</option>)}
          </select>
        </FormField>
        <FormField label="Description" error={errors.description?.message}>
          <textarea
            rows={5}
            className="input"
            placeholder="Describe the space, the surroundings and what makes it special."
            {...register('description')}
          />
        </FormField>
                <AiDescriptionHelper
          getContext={() => ({
            category: getValues('category'),
            city: getValues('city') === OTHER_CITY ? '' : getValues('city'),
            state: getValues('state'),
            bedrooms: getValues('bedrooms'),
            bathrooms: getValues('bathrooms'),
            maxGuests: getValues('maxGuests'),
            amenities,
          })}
          onUse={(text) => setValue('description', text, { shouldDirty: true, shouldValidate: true })}
        />
      </section>

      {/* Location */}
      <section className={`${card} space-y-4`}>
        <h2 className="font-display text-xl font-bold">Location</h2>
         <p className="text-sm text-ink/60">
          Your full address and Google Maps link are shown publicly on your property page, before and after booking.
        </p>

        <FormField label="Address" error={errors.address?.message}>
          <input className="input" placeholder="Survey 12, Shamirpet Road" {...register('address')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          {/* Country: changing it clears state and city */}
          <FormField label="Country" error={errors.country?.message}>
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  value={field.value}
                  options={countryOptions}
                  placeholder={geo ? 'Search country' : 'Loading...'}
                  onChange={(v) => {
                    field.onChange(v)
                    setValue('state', '')
                    setValue('city', '')
                    setCustomCity(false)
                  }}
                />
              )}
            />
          </FormField>

          {/* State: changing it clears the city */}
          <FormField label="State" error={errors.state?.message}>
            <Controller
              name="state"
              control={control}
              render={({ field }) =>
                noStates ? (
                  <input className="input" placeholder="State or region" {...field} />
                ) : (
                  <SearchableSelect
                    value={field.value}
                    options={stateOptions}
                    placeholder={geo ? 'Search state' : 'Loading...'}
                    onChange={(v) => {
                      field.onChange(v)
                      setValue('city', '')
                      setCustomCity(false)
                    }}
                  />
                )
              }
            />
          </FormField>

          <FormField label="City" error={errors.city?.message}>
            <Controller
              name="city"
              control={control}
              render={({ field }) =>
                noStates || customCity ? (
                  <div>
                    <input className="input" placeholder="Type your city" {...field} />
                    {customCity && !noStates && (
                      <button
                        type="button"
                        className="mt-1 text-xs font-medium text-velvet hover:underline"
                        onClick={() => {
                          setCustomCity(false)
                          field.onChange('')
                        }}
                      >
                        Choose from the list instead
                      </button>
                    )}
                  </div>
                ) : (
                  <SearchableSelect
                    value={field.value}
                    options={cityOptions}
                    disabled={!state}
                    placeholder={state ? 'Search city' : 'Select state first'}
                    extra={state ? { label: 'My city is not listed', value: OTHER_CITY } : null}
                    onChange={(v) => {
                      if (v === OTHER_CITY) {
                        setCustomCity(true)
                        field.onChange('')
                      } else {
                        field.onChange(v)
                      }
                    }}
                  />
                )
              }
            />
          </FormField>
        </div>

        <div>
          <FormField label="Google Maps link" error={errors.mapsLink?.message}>
            <input
              className="input"
              inputMode="url"
              placeholder="https://maps.app.goo.gl/..."
              {...register('mapsLink')}
            />
          </FormField>
          <p className="mt-2 text-xs text-ink/60">
            Open Google Maps, find your place, tap <strong>Share</strong>, then <strong>Copy link</strong>, and paste it
            here. Guests will see a <strong>Get directions</strong> button with this link on your public page.
          </p>
        </div>
      </section>

      {/* Price and capacity */}
      <section className={`${card} space-y-4`}>
        <h2 className="font-display text-xl font-bold">Price and capacity</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Price (₹)" error={errors.price?.message}>
            <input type="number" min="1" className="input" placeholder="5500" {...register('price')} />
          </FormField>
          <FormField label="Price is">
            <select className="input" {...register('pricingPeriod')}>
              {PRICING_PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Maximum guests" error={errors.maxGuests?.message}>
            <input type="number" min="1" className="input" placeholder="1" {...register('maxGuests')} />
          </FormField>
          <FormField label="Bedrooms" error={errors.bedrooms?.message}>
            <input type="number" min="0" className="input" placeholder="0" {...register('bedrooms')} />
          </FormField>
          <FormField label="Bathrooms" error={errors.bathrooms?.message}>
            <input type="number" min="0" className="input" placeholder="0" {...register('bathrooms')} />
          </FormField>
        </div>
      </section>

      {/* Amenities */}
      <section className={card}>
        <h2 className="font-display text-xl font-bold">Amenities</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AMENITIES.map((name) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={amenities.includes(name)}
                onChange={() => toggleAmenity(name)}
                className="h-4 w-4 accent-velvet"
              />
              {name}
            </label>
          ))}
        </div>
      </section>

      {/* Rules and cancellation */}
      <section className={`${card} space-y-4`}>
        <h2 className="font-display text-xl font-bold">House rules and cancellation</h2>

        <div>
          <label className="mb-1 block text-sm font-medium">House rules (optional)</label>
          <div className="flex gap-2">
            <input
              className="input"
              placeholder="No loud music after 10 PM"
              value={ruleText}
              maxLength={200}
              onChange={(e) => setRuleText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault() // Enter adds a rule, it must not submit the form
                  addRule()
                }
              }}
            />
            <button type="button" onClick={addRule} className="btn-outline !px-4">
              <Plus size={18} /> Add
            </button>
          </div>
          <ul className="mt-3 space-y-2">
            {rules.map((rule, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg bg-tint px-3 py-2 text-sm">
                {rule}
                <button
                  type="button"
                  onClick={() => setRules((list) => list.filter((_, idx) => idx !== i))}
                  aria-label="Remove rule"
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <FormField label="Cancellation policy">
          <select className="input" {...register('cancellationPolicy')}>
            {CANCELLATION_POLICIES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}: {p.text}</option>
            ))}
          </select>
        </FormField>
      </section>

      {/* Photos */}
      <section className={card}>
        <h2 className="font-display text-xl font-bold">Photos</h2>
        <p className="mt-1 text-sm text-ink/60">
          Up to {MAX_IMAGES} images (JPG, PNG or WebP, up to 10 MB each). The first image is the cover photo.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {existing.map((img) => (
            <div key={img.publicId} className="relative">
              <img src={imgUrl(img.url, 480)} alt="" className="h-28 w-full rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => removeExisting(img.publicId)}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                aria-label="Remove image"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {newFiles.map(({ preview }) => (
            <div key={preview} className="relative">
              <img src={preview} alt="" className="h-28 w-full rounded-xl object-cover" />
              <span className="absolute bottom-1 left-1 rounded bg-velvet px-2 py-0.5 text-[10px] font-semibold text-white">
                New
              </span>
              <button
                type="button"
                onClick={() => removeNew(preview)}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                aria-label="Remove image"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {totalImages < MAX_IMAGES && (
            <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-velvet/50 text-sm text-velvet transition hover:bg-tint">
              <ImagePlus size={24} /> Add photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleFiles} />
            </label>
          )}
        </div>
        <p className="mt-2 text-xs text-ink/60">{totalImages} / {MAX_IMAGES} photos</p>
        {imageError && <p className="mt-1 text-xs text-red-500">{imageError}</p>}
      </section>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        {isSubmitting ? 'Saving... (many photos can take a moment)' : submitLabel}
      </button>
    </form>
  )
}