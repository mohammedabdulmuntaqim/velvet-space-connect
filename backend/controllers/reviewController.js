import { createReview, listPropertyReviews } from '../services/reviewService.js'
import AppError from '../utils/AppError.js'

export const create = async (req, res) => {
  const review = await createReview(req.user, req.body)
  res.status(201).json({ success: true, message: 'Thank you for your review!', review })
}

export const getForProperty = async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.propertyId)) throw new AppError('Invalid property id', 400)
  const reviews = await listPropertyReviews(req.params.propertyId)
  res.json({ success: true, reviews })
}