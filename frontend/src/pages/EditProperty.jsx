import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import PropertyForm from '../components/PropertyForm'
import { getMyProperty, updateProperty } from '../services/propertyService'
import getErrorMessage from '../utils/getErrorMessage'

export default function EditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [property, setProperty] = useState(null)

  useEffect(() => {
    getMyProperty(id)
      .then((res) => setProperty(res.property))
      .catch((error) => {
        toast.error(getErrorMessage(error))
        navigate('/owner/dashboard')
      })
  }, [id, navigate])

  const handleSubmit = async (formData) => {
    try {
      await updateProperty(id, formData)
      toast.success('Property updated')
      navigate('/owner/dashboard')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  if (!property) return <div className="py-24 text-center text-ink/60">Loading...</div>

  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="font-display text-3xl font-bold">Edit property</h1>

      {property.status === 'rejected' && (
        <div className="my-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-500">
          <strong>Rejected:</strong> {property.rejectionReason}. Saving your changes sends it back for review.
        </div>
      )}

      <div className="mt-6">
        <PropertyForm initial={property} onSubmit={handleSubmit} submitLabel="Save changes" />
      </div>
    </div>
  )
}