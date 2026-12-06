import crypto from 'crypto'

// No 0, O, 1 or I, so a reference is easy to read out loud
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

// Example: VSC-K7M2QX
export function generateReference() {
  let code = ''
  for (let i = 0; i < 6; i++) code += CHARS[crypto.randomInt(CHARS.length)]
  return `VSC-${code}`
}