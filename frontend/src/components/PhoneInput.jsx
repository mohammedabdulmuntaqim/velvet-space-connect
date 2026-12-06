import { useEffect, useState } from 'react'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import SearchableSelect from './SearchableSelect'
import { COUNTRIES, countryOfNumber, splitPhone, toE164 } from '../utils/phone'

const LABELS = COUNTRIES.map((c) => c.label)
const labelOf = (code) => COUNTRIES.find((c) => c.code === code)?.label || ''
const codeOfLabel = (label) => COUNTRIES.find((c) => c.label === label)?.code
// "India (+91)" -> "+91"
const dialOfLabel = (label) => label.match(/\(([^)]+)\)$/)?.[1] || label

// value: the full number like "+919566525222" (or ""). onChange gets the same kind of text.
export default function PhoneInput({ value, onChange }) {
  const initial = splitPhone(value)
  const [country, setCountry] = useState(initial.country)
  const [national, setNational] = useState(initial.national) // digits only

  // If the form changes the value from outside (for example a reset), follow it
  useEffect(() => {
    if ((value || '') !== toE164(country, national)) {
      const next = splitPhone(value, country)
      setCountry(next.country)
      setNational(next.national)
    }
  }, [value])

  const changeCountry = (label) => {
    const code = codeOfLabel(label)
    if (!code) return
    setCountry(code)
    onChange(toE164(code, national))
  }

  const changeNumber = (e) => {
    const text = e.target.value

    // A pasted full number like "+44 7911 123456" switches the country by itself
    if (text.trim().startsWith('+')) {
      const parsed = parsePhoneNumberFromString(text)
      if (parsed) {
        setCountry(countryOfNumber(parsed, country))
        setNational(parsed.nationalNumber)
        onChange(parsed.number)
        return
      }
    }

    const digits = text.replace(/\D/g, '')
    setNational(digits)
    onChange(toE164(country, digits))
  }

  return (
    <div className="flex gap-2">
      <div className="w-28 shrink-0">
        <SearchableSelect
          value={labelOf(country)}
          options={LABELS}
          placeholder="Code"
          displayValue={dialOfLabel}
          listClassName="w-72 max-w-[75vw]"
          onChange={changeCountry}
        />
      </div>

      {/* Digits only, and we never rewrite what you typed, so you can edit at the front, middle or back */}
      <input
        className="input"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="Mobile number"
        value={national}
        onChange={changeNumber}
      />
    </div>
  )
}