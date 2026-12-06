import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

const MAX_SHOWN = 50 // long lists stay fast

// A box you can type in. Matching names appear in a list below it.
// extra:        adds one special line at the bottom, like "My city is not listed"
// displayValue: changes how the chosen value looks when the list is closed
// listClassName: size of the drop-down list
export default function SearchableSelect({
  value, options, onChange, placeholder, disabled = false, extra = null,
  displayValue = null, listClassName = 'w-full',
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0) // highlighted line
  const activeRef = useRef(null)

  // Names that START with the text come first, then names that CONTAIN it
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options

    const starts = []
    const contains = []
    for (const name of options) {
      const lower = name.toLowerCase()
      if (lower.startsWith(q)) starts.push(name)
      else if (lower.includes(q)) contains.push(name)
    }
    return [...starts, ...contains]
  }, [options, query])

  const extraLabel = extra?.label
  const extraValue = extra?.value

  const items = useMemo(() => {
    const list = matches.slice(0, MAX_SHOWN).map((name) => ({ label: name, value: name }))
    if (extraLabel) list.push({ label: extraLabel, value: extraValue, special: true })
    return list
  }, [matches, extraLabel, extraValue])

  useEffect(() => {
    setActive(0)
  }, [query, open])

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const choose = (item) => {
    onChange(item.value)
    setOpen(false)
    setQuery('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      if (open) {
        e.preventDefault() // Enter picks a line, it must not submit the form
        if (items[active]) choose(items[active])
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
    }
  }

  const closedText = displayValue ? displayValue(value || '') : value || ''

  return (
    <div className="relative">
      <input
        className="input pr-9"
        role="combobox"
        aria-expanded={open}
        autoComplete="off"
        disabled={disabled}
        value={open ? query : closedText}
        placeholder={open && value ? value : placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onBlur={() => {
          setOpen(false)
          setQuery('')
        }}
        onKeyDown={onKeyDown}
      />
      <ChevronDown
        size={18}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/50"
      />

      {open && !disabled && (
        <ul
          className={`absolute z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-ink/15 bg-surface py-1 shadow-lg ${listClassName}`}
        >
          {items.length === 0 && (
            <li className="px-4 py-2 text-sm text-ink/60">No match. Keep typing.</li>
          )}

          {items.map((item, i) => (
            <li
              key={`${item.value}-${i}`}
              ref={i === active ? activeRef : null}
              // mouse down (not click) so the box does not lose focus before the choice is made
              onMouseDown={(e) => {
                e.preventDefault()
                choose(item)
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-4 py-2 text-sm ${i === active ? 'bg-tint' : ''} ${
                item.special ? 'border-t border-ink/10 font-medium text-velvet' : ''
              } ${item.value === value ? 'font-semibold' : ''}`}
            >
              {item.label}
            </li>
          ))}

          {matches.length > MAX_SHOWN && (
            <li className="px-4 py-2 text-xs text-ink/60">
              Showing the first {MAX_SHOWN}. Keep typing to narrow the list.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}