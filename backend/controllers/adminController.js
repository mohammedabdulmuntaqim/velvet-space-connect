import {
  getStats, listUsers, setUserStatus, listProperties, getPropertyDetail,
  listBookings, listReviews, removeReview,
} from '../services/adminService.js'
import {
  userListSchema, propertyListSchema, bookingListSchema, reviewListSchema,
} from '../validators/adminValidators.js'

export const stats = async (req, res) => {
  res.json({ success: true, ...(await getStats()) })
}

// A ZodError from parse() becomes a 400 in the error handler
export const users = async (req, res) => {
  res.json({ success: true, ...(await listUsers(userListSchema.parse(req.query))) })
}

export const userStatus = async (req, res) => {
  const user = await setUserStatus(req.params.id, req.body)
  res.json({
    success: true,
    message: `Account ${user.status}`,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status },
  })
}

export const properties = async (req, res) => {
  res.json({ success: true, ...(await listProperties(propertyListSchema.parse(req.query))) })
}

export const propertyDetail = async (req, res) => {
  res.json({ success: true, property: await getPropertyDetail(req.params.id) })
}

export const bookings = async (req, res) => {
  res.json({ success: true, ...(await listBookings(bookingListSchema.parse(req.query))) })
}

export const reviews = async (req, res) => {
  res.json({ success: true, ...(await listReviews(reviewListSchema.parse(req.query))) })
}

export const deleteReview = async (req, res) => {
  await removeReview(req.params.id)
  res.json({ success: true, message: 'Review removed' })
}