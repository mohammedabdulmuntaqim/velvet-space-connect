import { createContext, useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'
import { getWishlistIds, addToWishlist, removeFromWishlist } from '../services/wishlistService'
import getErrorMessage from '../utils/getErrorMessage'

const WishlistContext = createContext()

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [ids, setIds] = useState([])
  const [ready, setReady] = useState(false) // true once the saved list has loaded

  const isCustomer = user?.role === 'customer'
  const userId = user?._id

  // Load the saved ids when a customer logs in. Everyone else has an empty list.
  useEffect(() => {
    if (!isCustomer) {
      setIds([])
      setReady(true)
      return
    }

    let ignore = false
    setReady(false)
    getWishlistIds()
      .then((res) => { if (!ignore) setIds(res.ids) })
      .catch(() => {})
      .finally(() => { if (!ignore) setReady(true) })

    return () => { ignore = true }
  }, [isCustomer, userId])

  const has = (propertyId) => ids.includes(propertyId)

  const toggle = async (propertyId) => {
    const wasSaved = ids.includes(propertyId)

    // Change the heart at once, then tell the server
    setIds((list) => (wasSaved ? list.filter((id) => id !== propertyId) : [...list, propertyId]))

    try {
      if (wasSaved) await removeFromWishlist(propertyId)
      else await addToWishlist(propertyId)
    } catch (error) {
      // Undo the change if the server said no
      setIds((list) => (wasSaved ? [...list, propertyId] : list.filter((id) => id !== propertyId)))
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <WishlistContext.Provider value={{ ids, ready, has, toggle }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => useContext(WishlistContext)