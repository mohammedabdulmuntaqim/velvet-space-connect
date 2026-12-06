// Vertical bars, for example one bar per month. data = [{ label, value }]
export function ColumnChart({ data }) {
  const max = Math.max(1, ...data.map((item) => item.value))

  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((item) => (
        <div key={item.label} className="flex h-full flex-1 flex-col items-center gap-1">
          <span className="text-xs font-medium">{item.value}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-lg bg-velvet transition-all"
              style={{ height: `${(item.value / max) * 100}%`, minHeight: item.value ? 4 : 2 }}
            />
          </div>
          <span className="text-xs text-ink/60">{item.label}</span>
        </div>
      ))}
    </div>
  )
}

// Horizontal bars, for example one bar per property type. data = [{ label, value }]
export function RowBars({ data }) {
  const max = Math.max(1, ...data.map((item) => item.value))

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-velvet transition-all"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}