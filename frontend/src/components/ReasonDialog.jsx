import { useEffect, useState } from 'react'

export default function ReasonDialog({
  open, title, text, confirmLabel = 'Confirm', cancelLabel = 'Keep it', loading,
  onConfirm, onCancel,
  showReason = true, // false: no text box at all
  required = false, // true: the reason must be written
  danger = true, // false: a purple button instead of a red one
}) {
  const [reason, setReason] = useState('')
  const [missing, setMissing] = useState(false)

  // Start empty every time the dialog opens
  useEffect(() => {
    if (open) {
      setReason('')
      setMissing(false)
    }
  }, [open])

  if (!open) return null

  const confirm = () => {
    const value = reason.trim()
    if (showReason && required && !value) {
      setMissing(true)
      return
    }
    onConfirm(value)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-xl">
        <h3 className="font-display text-xl font-bold">{title}</h3>
        <p className="mt-2 text-sm text-ink/70">{text}</p>

        {showReason && (
          <>
            <label className="mt-4 block text-sm font-medium">
              Reason{required ? '' : ' (optional)'}
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                setMissing(false)
              }}
              className="input mt-1"
            />
            {missing && <p className="mt-1 text-xs text-red-500">Please write a reason.</p>}
          </>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} disabled={loading} className="btn-outline !py-1.5">
            {cancelLabel}
          </button>
          <button
            onClick={confirm}
            disabled={loading}
            className={`rounded-full px-6 py-1.5 font-semibold text-white transition disabled:opacity-60 ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-velvet hover:bg-navy'
            }`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}