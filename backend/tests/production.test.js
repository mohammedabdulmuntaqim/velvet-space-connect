import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findEnvProblems } from '../config/envCheck.js'
import { parseFrom } from '../utils/sendEmail.js'

const GOOD = {
  MONGO_URI: 'mongodb://localhost:27017/test',
  JWT_ACCESS_SECRET: 'a'.repeat(40),
  OTP_SECRET: 'b'.repeat(40),
  CLIENT_URL: 'http://localhost:5173',
  CLOUDINARY_CLOUD_NAME: 'cloud',
  CLOUDINARY_API_KEY: 'key',
  CLOUDINARY_API_SECRET: 'secret',
}

const GOOD_PRODUCTION = {
  ...GOOD,
  CLIENT_URL: 'https://velvet.vercel.app',
  EMAIL_FROM: 'Velvet Space Connect <a@b.com>',
  BREVO_API_KEY: 'xkeysib-example',
  CONTACT_EMAIL: 'contact@example.com',
}

test('an empty environment lists what is missing', () => {
  const problems = findEnvProblems({}, false)
  assert.ok(problems.includes('MONGO_URI is missing'))
  assert.ok(problems.includes('OTP_SECRET is missing'))
})

test('a complete development environment has no problems', () => {
  assert.deepEqual(findEnvProblems(GOOD, false), [])
})

test('a slash at the end of CLIENT_URL is a problem', () => {
  const problems = findEnvProblems({ ...GOOD, CLIENT_URL: 'http://localhost:5173/' }, false)
  assert.equal(problems.length, 1)
})

test('TRUST_PROXY must be a number', () => {
  assert.equal(findEnvProblems({ ...GOOD, TRUST_PROXY: 'abc' }, false).length, 1)
  assert.deepEqual(findEnvProblems({ ...GOOD, TRUST_PROXY: '2' }, false), [])
})

test('a complete production environment has no problems', () => {
  assert.deepEqual(findEnvProblems(GOOD_PRODUCTION, true), [])
})

test('production rejects short secrets', () => {
  const problems = findEnvProblems({ ...GOOD_PRODUCTION, JWT_ACCESS_SECRET: 'short' }, true)
  assert.ok(problems.some((p) => p.includes('JWT_ACCESS_SECRET')))
})

test('production needs an https CLIENT_URL', () => {
  const problems = findEnvProblems({ ...GOOD_PRODUCTION, CLIENT_URL: 'http://velvet.vercel.app' }, true)
  assert.ok(problems.some((p) => p.includes('https')))
})

test('production needs a way to send email', () => {
  const { BREVO_API_KEY, ...withoutEmail } = GOOD_PRODUCTION
  assert.ok(findEnvProblems(withoutEmail, true).some((p) => p.includes('BREVO_API_KEY')))

  const withGmail = { ...withoutEmail, EMAIL_USER: 'me@gmail.com', EMAIL_PASS: 'app-password' }
  assert.deepEqual(findEnvProblems(withGmail, true), [])
})

test('the sender is split into a name and an address', () => {
  assert.deepEqual(parseFrom('Velvet Space Connect <a@gmail.com>'), {
    name: 'Velvet Space Connect',
    email: 'a@gmail.com',
  })
  assert.deepEqual(parseFrom('"Velvet" <a@b.com>'), { name: 'Velvet', email: 'a@b.com' })
  assert.deepEqual(parseFrom('a@b.com'), { name: 'Velvet Space Connect', email: 'a@b.com' })
  assert.deepEqual(parseFrom(), { name: 'Velvet Space Connect', email: '' })
})