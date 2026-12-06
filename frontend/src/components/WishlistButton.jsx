import { Heart } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'

export default function WishlistButton({ propertyId, className = '' }) {
  const { user } = useAuth()
  const { has, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  // Owners and admins do not have a wishlist
  if (user && user.role !== 'customer') return null

  const saved = user ? has(propertyId) : false

  const handleClick = () => {
    if (!user) {
      toast('Log in to save spaces to your wishlist')
      navigate('/login', { state: { from: location } })
      return
    }
    toggle(propertyId)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`rounded-full bg-white p-2 shadow transition hover:scale-110 ${className}`}
    >
      <Heart size={18} className={saved ? 'fill-velvet text-velvet' : 'text-navy'} />
    </button>
  )
}