import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CalendarPlus, CheckCircle2, XCircle, Ban, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import EmptyState from '../components/EmptyState'
import { useNotifications } from '../context/NotificationContext'
import {
  getNotifications, markNotificationRead, markAllNotificationsRead,
} from '../services/notificationService'
import { timeAgo } from '../utils/format'
import getErrorMessage from '../utils/getErrorMessage'

const ICONS = {
  booking_requested: CalendarPlus,
  booking_confirmed: CheckCircle2,
  booking_rejected: XCircle,
  booking_cancelled: Ban,
  review_received: Star,
}

export default function Notifications() {
  const navigate = useNavigate()
  const { setUnread } = useNotifications()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getNotifications()
      .then((res) => {
        setItems(res.notifications)
        setUnread(res.unread)
      })
      .catch((err) => setError(getErrorMessage(err)))
  }, [setUnread])

  // Open a notification: mark it read, then go to the page it is about
  const open = (item) => {
    if (!item.isRead) {
      setItems((list) => list.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)))
      setUnread((count) => Math.max(0, count - 1))
      markNotificationRead(item._id).catch(() => {})
    }
    if (item.link) navigate(item.link)
  }

  const markAll = async () => {
    try {
      await markAllNotificationsRead()
      setItems((list) => list.map((n) => ({ ...n, isRead: true })))
      setUnread(0)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const hasUnread = items?.some((n) => !n.isRead)

  return (
    <div className="container-page max-w-2xl py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold">Notifications</h1>
        {hasUnread && (
          <button onClick={markAll} className="text-sm font-semibold text-velvet hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      <div className="mt-8">
        {error ? (
          <EmptyState title="Could not load notifications" text={error} />
        ) : !items ? (
          <div className="h-32 animate-pulse rounded-2xl bg-ink/10" />
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-surface px-6 py-16 text-center shadow-md">
            <Bell size={40} className="mx-auto text-velvet" />
            <h2 className="mt-4 font-display text-xl font-bold">You are all caught up</h2>
            <p className="mt-2 text-sm text-ink/70">
              Booking updates and reviews will show up here.
            </p>
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((item) => {
                const Icon = ICONS[item.type] || Bell
                return (
                  <li key={item._id}>
                    <button
                      onClick={() => open(item)}
                      className={`flex w-full items-start gap-4 rounded-2xl p-4 text-left shadow-md transition hover:-translate-y-0.5 ${
                        item.isRead ? 'bg-surface' : 'bg-tint'
                      }`}
                    >
                      <Icon size={22} className="mt-0.5 shrink-0 text-velvet" />
                      <span className="flex-1">
                        <span className="flex items-center gap-2 font-semibold">
                          {item.title}
                          {!item.isRead && <span className="h-2 w-2 rounded-full bg-velvet" aria-label="Unread" />}
                        </span>
                        <span className="mt-1 block text-sm text-ink/80">{item.message}</span>
                        <span className="mt-1 block text-xs text-ink/50">{timeAgo(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-center text-xs text-ink/50">Showing your latest 30 notifications.</p>
          </>
        )}
      </div>
    </div>
  )
}