export default function PropertyCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl bg-surface shadow-md">
      <div className="h-52 bg-ink/10" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 rounded bg-ink/10" />
        <div className="h-3 w-1/2 rounded bg-ink/10" />
        <div className="h-5 w-1/3 rounded bg-ink/10" />
      </div>
    </div>
  )
}