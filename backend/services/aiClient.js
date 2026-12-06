import AppError from '../utils/AppError.js'

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

// The model sometimes wraps its JSON in ```json fences. Remove them and read the JSON inside.
function readJson(text) {
  const cleaned = text.replace(/```json|```/gi, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')

  if (start !== -1 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1))
    } catch {
      // falls through to the error below
    }
  }
  throw new AppError('The AI gave an answer we could not read. Please try again.', 502, 'AI_BAD_JSON')
}

// Sends one request and returns the JSON object the AI answered with.
// The result is untrusted: callers must validate it before using it.
export async function generateJson({ system, prompt, temperature = 0.2, maxOutputTokens = 2048 }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new AppError('The AI service is not set up yet.', 503, 'AI_NOT_CONFIGURED')

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000) // do not wait forever

  let response
  try {
    response = await fetch(`${API_BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature, maxOutputTokens, responseMimeType: 'application/json' },
      }),
      signal: controller.signal,
    })
  } catch {
    throw new AppError('The AI service did not answer in time. Please try again.', 504, 'AI_TIMEOUT')
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    const details = (await response.text()).slice(0, 300)
    console.error(`Gemini error ${response.status}:`, details) // for you, in the terminal (never the key)

    if (response.status === 429) {
      throw new AppError('The AI service is busy right now. Please try again in a minute.', 429, 'AI_BUSY')
    }
    throw new AppError('The AI service is not available right now.', 503, 'AI_UNAVAILABLE')
  }

  const data = await response.json()

  if (data.promptFeedback?.blockReason) {
    throw new AppError('The AI could not answer that. Please rephrase.', 422, 'AI_BLOCKED')
  }

  const text = (data.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? '').join('').trim()
  if (!text) throw new AppError('The AI could not answer that. Please try again.', 502, 'AI_EMPTY')

  return readJson(text)
}