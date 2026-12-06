import {
  listWishlist, listWishlistIds, addToWishlist, removeFromWishlist,
} from '../services/wishlistService.js'
import AppError from '../utils/AppError.js'

const checkId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError('Invalid property id', 400)
}

export const getWishlist = async (req, res) => {
  const properties = await listWishlist(req.user._id)
  res.json({ success: true, properties })
}

export const getWishlistIds = async (req, res) => {
  const ids = await listWishlistIds(req.user._id)
  res.json({ success: true, ids })
}

export const add = async (req, res) => {
  checkId(req.params.propertyId)
  await addToWishlist(req.user._id, req.params.propertyId)
  res.status(201).json({ success: true, message: 'Saved to your wishlist' })
}

export const remove = async (req, res) => {
  checkId(req.params.propertyId)
  await removeFromWishlist(req.user._id, req.params.propertyId)
  res.json({ success: true, message: 'Removed from your wishlist' })
}