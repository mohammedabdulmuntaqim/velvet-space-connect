// Shown for a moment while a page's code loads
export default function PageLoader() {
  return (
    <div className="container-page py-24" role="status" aria-label="Loading">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-velvet/30 border-t-velvet" />
    </div>
  )
}