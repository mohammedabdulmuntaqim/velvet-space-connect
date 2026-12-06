import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { getUnreadCount } from '../services/notificationService'

const NotificationContext = createContext()

const CHECK_EVERY_MS = 60 * 1000 // look for new notifications every minute

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [unread, setUnread] = useState(0)
  const userId = user?._id

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      const res = await getUnreadCount()
      setUnread(res.unread)
    } catch {
      // A missed check is fine. We will check again soon.
    }
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setUnread(0)
      return
    }

    refresh()
    const timer = setInterval(refresh, CHECK_EVERY_MS)

    // Also check when the person comes back to this browser tab
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [userId, refresh])

  return (
    <NotificationContext.Provider value={{ unread, setUnread, refresh }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)