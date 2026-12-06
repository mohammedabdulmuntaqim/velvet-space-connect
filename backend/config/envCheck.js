const ALWAYS_REQUIRED = [
  'MONGO_URI',
  'JWT_ACCESS_SECRET',
  'OTP_SECRET',
  'CLIENT_URL',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
]

const SECRETS = ['JWT_ACCESS_SECRET', 'OTP_SECRET']

// Returns a list of problems. An empty list means everything is fine.
export function findEnvProblems(env, isProduction) {
  const problems = []
  const has = (name) => Boolean(env[name] && String(env[name]).trim())

  for (const name of ALWAYS_REQUIRED) {
    if (!has(name)) problems.push(`${name} is missing`)
  }

  // CORS needs the address exactly, so a slash at the end would break it
  if (has('CLIENT_URL') && env.CLIENT_URL.endsWith('/')) {
    problems.push('CLIENT_URL must not end with a slash')
  }

  if (has('TRUST_PROXY') && !/^\d+$/.test(env.TRUST_PROXY)) {
    problems.push('TRUST_PROXY must be a whole number like 1 or 2')
  }

  if (!isProduction) return problems

  for (const name of SECRETS) {
    if (has(name) && env[name].length < 32) {
      problems.push(`${name} must be at least 32 characters`)
    }
  }

  if (has('CLIENT_URL') && !env.CLIENT_URL.startsWith('https://')) {
    problems.push('CLIENT_URL must start with https:// in production')
  }

  if (!has('EMAIL_FROM')) problems.push('EMAIL_FROM is missing')

  if (!has('BREVO_API_KEY') && !(has('EMAIL_USER') && has('EMAIL_PASS'))) {
    problems.push('Set BREVO_API_KEY (or EMAIL_USER and EMAIL_PASS) so emails can be sent')
  }

  if (!has('CONTACT_EMAIL')) problems.push('CONTACT_EMAIL is missing')

  return problems
}