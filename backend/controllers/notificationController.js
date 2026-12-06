import {
  listNotifications, countUnread, markRead, markAllRead,
} from '../services/notificationService.js'

export const list = async (req, res) => {
  const { items, unread } = await listNotifications(req.user._id)
  res.json({ success: true, notifications: items, unread })
}

export const unreadCount = async (req, res) => {
  const unread = await countUnread(req.user._id)
  res.json({ success: true, unread })
}

export const readOne = async (req, res) => {
  await markRead(req.user._id, req.params.id)
  res.json({ success: true })
}

export const readAll = async (req, res) => {
  await markAllRead(req.user._id)
  res.json({ success: true })
}