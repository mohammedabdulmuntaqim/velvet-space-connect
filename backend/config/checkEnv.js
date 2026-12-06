import 'dotenv/config'
import { findEnvProblems } from './envCheck.js'

const problems = findEnvProblems(process.env, process.env.NODE_ENV === 'production')

if (problems.length > 0) {
  console.error('\nThe server cannot start. Please fix these settings:')
  problems.forEach((problem) => console.error(`  - ${problem}`))
  console.error('')
  process.exit(1)
}

if (!process.env.GEMINI_API_KEY) {
  console.warn('Note: GEMINI_API_KEY is not set, so the AI features will say they are not set up.')
}