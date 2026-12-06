import {
  addProperty, editProperty, changeActive, removeProperty, fetchOwnerProperties,
  fetchOwnerProperty, changeStatus, fetchPublicList, fetchPublicProperty,
} from '../services/propertyService.js'
import { listQuerySchema } from '../validators/propertyValidators.js'

export const createProperty = async (req, res) => {
  const property = await addProperty(req.user._id, req.body, req.files)
  res.status(201).json({
    success: true,
    message: 'Property submitted. It will appear after admin approval.',
    property,
  })
}

export const updateProperty = async (req, res) => {
  const property = await editProperty(req.user._id, req.params.id, req.body, req.files)
  res.json({ success: true, message: 'Property updated', property })
}

export const setPropertyActive = async (req, res) => {
  const property = await changeActive(req.user._id, req.params.id, req.body.isActive)
  res.json({ success: true, message: property.isActive ? 'Listing is visible' : 'Listing is hidden', property })
}

export const deleteProperty = async (req, res) => {
  await removeProperty(req.user, req.params.id)
  res.json({ success: true, message: 'Property deleted' })
}

export const getMyProperties = async (req, res) => {
  const properties = await fetchOwnerProperties(req.user._id)
  res.json({ success: true, properties })
}

export const getMyProperty = async (req, res) => {
  const property = await fetchOwnerProperty(req.user._id, req.params.id)
  res.json({ success: true, property })
}

export const setPropertyStatus = async (req, res) => {
  const { status, rejectionReason } = req.body
  const property = await changeStatus(req.params.id, status, rejectionReason)
  res.json({ success: true, message: `Property ${status}`, property })
}

export const listProperties = async (req, res) => {
  const query = listQuerySchema.parse(req.query) // a ZodError becomes a 400 in errorHandler
  const result = await fetchPublicList(query)
  res.json({ success: true, ...result })
}

export const getProperty = async (req, res) => {
  const property = await fetchPublicProperty(req.params.id)
  res.json({ success: true, property })
}