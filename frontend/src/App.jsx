import { lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'

// Loaded only when the page is opened, so the first visit downloads less
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const Explore = lazy(() => import('./pages/Explore'))
const Trending = lazy(() => import('./pages/Trending'))
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const PropertyDetails = lazy(() => import('./pages/PropertyDetails'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const Profile = lazy(() => import('./pages/Profile'))
const MyBookings = lazy(() => import('./pages/MyBookings'))
const BookingDetails = lazy(() => import('./pages/BookingDetails'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Notifications = lazy(() => import('./pages/Notifications'))
const OwnerDashboard = lazy(() => import('./pages/OwnerDashboard'))
const OwnerBookings = lazy(() => import('./pages/OwnerBookings'))
const AddProperty = lazy(() => import('./pages/AddProperty'))
const EditProperty = lazy(() => import('./pages/EditProperty'))
const AdminOverview = lazy(() => import('./pages/AdminOverview'))
const AdminUsers = lazy(() => import('./pages/AdminUsers'))
const AdminProperties = lazy(() => import('./pages/AdminProperties'))
const AdminBookings = lazy(() => import('./pages/AdminBookings'))
const AdminReviews = lazy(() => import('./pages/AdminReviews'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route element={<MainLayout />}>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/search" element={<Explore />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          {/* Any logged-in user. The server decides who may see a booking. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/bookings/:id" element={<BookingDetails />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* Customer only. The customer "dashboard" is My Bookings. */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route path="/dashboard" element={<Navigate to="/my-bookings" replace />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/wishlist" element={<Wishlist />} />
          </Route>

          {/* Owner only */}
          <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
            <Route path="/owner/dashboard" element={<OwnerDashboard />} />
            <Route path="/owner/bookings" element={<OwnerBookings />} />
            <Route path="/owner/properties/new" element={<AddProperty />} />
            <Route path="/owner/properties/:id/edit" element={<EditProperty />} />
          </Route>

          {/* Admin only. AdminLayout adds the tab bar around every admin page. */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminOverview />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/properties" element={<AdminProperties />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
              <Route path="/admin/reviews" element={<AdminReviews />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}