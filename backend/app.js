import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/authRoutes.js'
import propertyRoutes from './routes/propertyRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import wishlistRoutes from './routes/wishlistRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import { apiLimiter } from './middleware/rateLimiters.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

const app = express()

// On the live site, visitors reach the backend through proxies (Vercel, then Render).
// TRUST_PROXY = how many proxies to trust, so req.ip is the real visitor and not a proxy.
// Only used in production, or anyone could fake their address on a local run.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', Number(process.env.TRUST_PROXY || 1))
}

app.use(helmet())
app.use(compression()) // smaller responses, faster pages
app.use(
  cors({
    origin: process.env.CLIENT_URL, // only our React app
    credentials: true,              // allow cookies
  })
)
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

// Health check comes first, so it is never blocked by a limit
app.get('/api/health', (req, res) => {
  const body = { success: true, message: 'API is running' }
  // TEMPORARY: set SHOW_IP=true to check that req.ip is the visitor's own address (Phase 11B)
  if (process.env.SHOW_IP === 'true') body.ip = req.ip
  res.json(body)
})

app.use('/api', apiLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/properties', propertyRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/wishlist', wishlistRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/contact', contactRoutes)

// These two must stay LAST
app.use(notFound)
app.use(errorHandler)

export default app