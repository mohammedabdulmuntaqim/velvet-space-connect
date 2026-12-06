import { useEffect, useState } from 'react'
import { X, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import StatusBadge from './StatusBadge'
import ReasonDialog from './ReasonDialog'
import { getAdminProperty, decideProperty, deleteListing } from '../services/adminService'
import { CANCELLATION_POLICIES } from '../utils/constants'
import { formatPrice, categoryLabel, formatDay } from '../utils/format'
import { imgUrl } from '../utils/image'
import getErrorMessage from '../utils/getErrorMessage'

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-ink/60">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}

// A full-screen review of one listing. onChanged reloads the list, onClose closes the panel.
export default function PropertyReviewPanel({ id, onClose, onChanged }) {
  const [property, setProperty] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null) // 'reject' or 'remove'
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let ignore = false
    getAdminProperty(id)
      .then((res) => { if (!ignore) setProperty(res.property) })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)) })
    return () => { ignore = true }
  }, [id])

  // Runs one decision, then closes the panel and refreshes the list
  const run = async (action, message) => {
    setBusy(true)
    try {
      await action()
      toast.success(message)
      onChanged()
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const approve = () =>
    run(() => decideProperty(id, { status: 'approved' }), 'Listing approved. The owner was notified.')
  const reject = (reason) =>
    run(
      () => decideProperty(id, { status: 'rejected', rejectionReason: reason }),
      'Listing rejected. The owner was notified.'
    )
  const remove = () => run(() => deleteListing(id), 'Listing removed. The owner was notified.')

  const policy = property && CANCELLATION_POLICIES.find((p) => p.value === property.cancellationPolicy)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4">
      <div className="mx-auto my-6 w-full max-w-3xl rounded-2xl bg-surface p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Review listing</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-tint">
            <X size={22} />
          </button>
        </div>

        {error ? (
          <p className="mt-6 text-sm text-red-500">{error}</p>
        ) : !property ? (
          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-ink/10" />
        ) : (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <h3 className="text-xl font-semibold">{property.title}</h3>
              <StatusBadge property={property} />
            </div>
            <p className="mt-1 text-sm text-ink/60">
              {categoryLabel(property.category)} · submitted {formatDay(property.createdAt)}
            </p>

            {property.status === 'rejected' && property.rejectionReason && (
              <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                Rejected: {property.rejectionReason}
              </p>
            )}

            {/* Photos: click one to open the large version in a new tab */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {property.images.map((img) => (
                <a key={img.publicId} href={imgUrl(img.url, 1600)} target="_blank" rel="noopener noreferrer">
                  <img
                    src={imgUrl(img.url, 480)}
                    alt=""
                    loading="lazy"
                    className="h-24 w-full rounded-lg object-cover transition hover:opacity-80"
                  />
                </a>
              ))}
            </div>

            <dl className="mt-5 divide-y divide-ink/10">
              <Row label="Owner">
                {property.owner?.name} <span className="font-normal text-ink/60">({property.owner?.email})</span>
              </Row>
              <Row label="Price">
                {formatPrice(property.price)} / {property.pricingPeriod}
              </Row>
              <Row label="Guests, bedrooms, bathrooms">
                {property.maxGuests} · {property.bedrooms} · {property.bathrooms}
              </Row>
              <Row label="Address">
                {property.address}, {property.city}, {property.state}, {property.country}
              </Row>
              <Row label="Google Maps link">
                {property.mapsLink ? (
                  <a
                    href={property.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-velvet hover:underline"
                  >
                    Open the map <ExternalLink size={14} />
                  </a>
                ) : (
                  'No link'
                )}
              </Row>
              <Row label="Cancellation policy">{policy ? policy.label : property.cancellationPolicy}</Row>
              <Row label="Amenities">{property.amenities.length ? property.amenities.join(', ') : 'None'}</Row>
              <Row label="House rules">{property.rules.length ? property.rules.join(' · ') : 'None'}</Row>
            </dl>

            <h4 className="mt-5 font-semibold">Description</h4>
            <p className="mt-1 whitespace-pre-line text-sm text-ink/80">{property.description}</p>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-ink/10 pt-5">
              {property.status !== 'approved' && (
                <button onClick={approve} disabled={busy} className="btn-primary disabled:opacity-60">
                  Approve
                </button>
              )}
              {property.status !== 'rejected' && (
                <button
                  onClick={() => setDialog('reject')}
                  disabled={busy}
                  className="btn-outline !border-red-500 !text-red-500 hover:!bg-red-500 hover:!text-white"
                >
                  Reject
                </button>
              )}
              <button
                onClick={() => setDialog('remove')}
                disabled={busy}
                className="ml-auto text-sm font-medium text-red-500 hover:underline"
              >
                Remove listing
              </button>
            </div>
          </>
        )}
      </div>

      <ReasonDialog
        open={dialog === 'reject'}
        required
        title="Reject this listing?"
        text="The owner is told why, and can edit the listing and send it for review again."
        confirmLabel="Reject listing"
        cancelLabel="Cancel"
        loading={busy}
        onConfirm={reject}
        onCancel={() => setDialog(null)}
      />

      <ReasonDialog
        open={dialog === 'remove'}
        showReason={false}
        title="Remove this listing?"
        text="It is deleted with its photos, and its upcoming bookings are cancelled. The owner is told. This cannot be undone."
        confirmLabel="Remove listing"
        cancelLabel="Cancel"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setDialog(null)}
      />
    </div>
  )
}