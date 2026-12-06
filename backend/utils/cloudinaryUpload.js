import cloudinary from '../config/cloudinary.js'

// Uploads one image (a Buffer in memory) and returns { url, publicId }
// The original is stored untouched. Smaller copies are made later, through the image URL.
export const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'velvet-space-connect/properties',
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'], // Cloudinary rejects non-images too
      },
      (error, result) =>
        error ? reject(error) : resolve({ url: result.secure_url, publicId: result.public_id })
    )
    stream.end(buffer)
  })

// Deletes images; never throws (a failed delete must not break the request)
export const deleteImages = (publicIds) =>
  Promise.allSettled(publicIds.map((id) => cloudinary.uploader.destroy(id)))