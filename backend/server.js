import './config/checkEnv.js' // loads .env and stops the server if a setting is missing
import 'dotenv/config'        // harmless: .env is already loaded by the line above
import app from './app.js'
import connectDB from './config/db.js'

const PORT = process.env.PORT || 5000

await connectDB()
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))