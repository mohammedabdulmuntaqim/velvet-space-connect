import { useState } from 'react'
import { Search } from 'lucide-react'

// A search box. It searches when you press Enter or click Search, not on every key.
export default function AdminSearch({ placeholder, onSearch }) {
  const [text, setText] = useState('')

  const submit = (e) => {
    e.preventDefault()
    onSearch(text.trim())
  }

  const clear = () => {
    setText('')
    onSearch('')
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={80}
        className="input"
      />
      <button type="submit" className="btn-primary shrink-0 !px-4 !py-2">
        <Search size={16} /> Search
      </button>
      {text && (
        <button type="button" onClick={clear} className="shrink-0 text-sm font-medium text-velvet hover:underline">
          Clear
        </button>
      )}
    </form>
  )
}