import Notification from '../models/Notification.js'
import AppError from '../utils/AppError.js'

export async function listNotifications(userId) {
  const [items, unread] = await Promise.all([
    Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ user: userId, isRead: false }),
  ])
  return { items, unread }
}

export const countUnread = (userId) => Notification.countDocuments({ user: userId, isRead: false })

export async function markRead(userId, id) {
  // user: userId means you can only mark YOUR OWN notices
  const result = await Notification.updateOne({ _id: id, user: userId }, { $set: { isRead: true } })
  if (result.matchedCount === 0) throw new AppError('Notification not found', 404)
}

export const markAllRead = (userId) =>
  Notification.updateMany({ user: userId, isRead: false }, { $set: { isRead: true } })