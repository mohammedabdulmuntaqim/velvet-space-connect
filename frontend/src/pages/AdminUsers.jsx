import { useState } from 'react'
import toast from 'react-hot-toast'
import AdminSearch from '../components/AdminSearch'
import TableShell from '../components/TableShell'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import ReasonDialog from '../components/ReasonDialog'
import useAdminList from '../hooks/useAdminList'
import { getAdminUsers, setUserStatus } from '../services/adminService'
import { formatDay } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'

export default function AdminUsers() {
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null) // { user, action: 'suspend' | 'reactivate' }
  const [busy, setBusy] = useState(false)

  const { data, loading, error, reload } = useAdminList(getAdminUsers, { role, status, q, page, limit: 10 })

  // A new filter always starts on page 1
  const change = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const apply = async (reason) => {
    setBusy(true)
    try {
      const suspend = target.action === 'suspend'
      await setUserStatus(target.user._id, {
        status: suspend ? 'suspended' : 'active',
        reason: reason || undefined,
      })
      toast.success(suspend ? 'Account suspended' : 'Account reactivated')
      setTarget(null)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const suspending = target?.action === 'suspend'

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">Users</h2>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select className="input !w-auto" value={role} onChange={(e) => change(setRole)(e.target.value)} aria-label="Role">
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="owner">Owners</option>
        </select>
        <select className="input !w-auto" value={status} onChange={(e) => change(setStatus)(e.target.value)} aria-label="Status">
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <div className="min-w-[16rem] flex-1">
          <AdminSearch placeholder="Search by name or email" onSearch={change(setQ)} />
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <EmptyState title="Could not load users" text={error} />
        ) : loading && !data ? (
          <div className="h-40 animate-pulse rounded-2xl bg-ink/10" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No users found" text="Try another filter or search." />
        ) : (
          <>
            <p className="mb-3 text-sm text-ink/60">{data.total} users</p>
            <TableShell columns={['User', 'Role', 'Status', 'Activity', 'Joined', '']}>
              {data.items.map((u) => (
                <tr key={u._id} className="border-b border-ink/5 align-top last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-ink/60">{u.email}</p>
                    {!u.isEmailVerified && (
                      <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600">
                        Email not verified
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        u.status === 'active' ? 'bg-green-500/15 text-green-600' : 'bg-red-500/15 text-red-500'
                      }`}
                    >
                      {u.status === 'active' ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.role === 'owner'
                      ? `${u.propertyCount ?? 0} ${u.propertyCount === 1 ? 'listing' : 'listings'}`
                      : `${u.bookingCount ?? 0} ${u.bookingCount === 1 ? 'booking' : 'bookings'}`}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDay(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    {u.status === 'active' ? (
                      <button
                        onClick={() => setTarget({ user: u, action: 'suspend' })}
                        className="btn-outline !border-red-500 !px-3 !py-1 !text-red-500 hover:!bg-red-500 hover:!text-white"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => setTarget({ user: u, action: 'reactivate' })}
                        className="btn-outline !px-3 !py-1"
                      >
                        Reactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </TableShell>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>

      <ReasonDialog
        open={!!target}
        title={suspending ? `Suspend ${target?.user.name}?` : `Reactivate ${target?.user.name}?`}
        text={
          suspending
            ? 'They will be logged out everywhere and cannot log in. If they are an owner, their live listings will be hidden.'
            : 'They can log in again. An owner must click Show on each listing to publish it again.'
        }
        showReason={suspending}
        danger={suspending}
        confirmLabel={suspending ? 'Suspend account' : 'Reactivate account'}
        cancelLabel="Cancel"
        loading={busy}
        onConfirm={apply}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}