export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null

  return (
    <div className="mt-10 flex items-center justify-center gap-4">
      <button
        className="btn-outline !py-1.5 disabled:pointer-events-none disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-sm">Page {page} of {pages}</span>
      <button
        className="btn-outline !py-1.5 disabled:pointer-events-none disabled:opacity-40"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </div>
  )
}