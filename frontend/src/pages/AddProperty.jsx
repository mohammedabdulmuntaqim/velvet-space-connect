import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import PropertyForm from '../components/PropertyForm'
import { createProperty } from '../services/propertyService'
import getErrorMessage from '../utils/getErrorMessage'

export default function AddProperty() {
  const navigate = useNavigate()

  const handleSubmit = async (formData) => {
    try {
      await createProperty(formData)
      toast.success('Property submitted. It will go live after approval.')
      navigate('/owner/dashboard')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="font-display text-3xl font-bold">Add a property</h1>
      <p className="mb-6 mt-1 text-ink/70">Tell guests about your space. New listings are reviewed before they go live.</p>
      <PropertyForm onSubmit={handleSubmit} submitLabel="Submit for approval" />
    </div>
  )
}