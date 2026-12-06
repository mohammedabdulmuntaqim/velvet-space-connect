import { useCallback, useEffect, useRef, useState } from 'react'

// Chrome and Edge. Firefox has no speech recognition, so "supported" is false there.
const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined

const BLOCKED = 'The microphone is blocked. Allow it in your browser settings, or type instead.'
const ERROR_TEXT = {
  'not-allowed': BLOCKED,
  'service-not-allowed': BLOCKED,
  'no-speech': "I didn't hear anything. Please try again.",
  'audio-capture': 'No microphone was found.',
  network: 'Voice recognition needs an internet connection.',
}

// onFinal(text) runs once, when the person stops speaking
export default function useSpeechRecognition({ onFinal }) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('') // the words heard so far
  const [error, setError] = useState('')
  const recognitionRef = useRef(null)
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal // always call the latest version
  })

  const start = useCallback(() => {
    if (!SpeechRecognition) return
    setError('')
    setInterim('')

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false

    let delivered = false

    recognition.onstart = () => setListening(true)

    recognition.onresult = (event) => {
      const results = Array.from(event.results)
      const heard = results.map((result) => result[0].transcript).join('')
      setInterim(heard)

      if (results[results.length - 1].isFinal && !delivered) {
        delivered = true
        onFinalRef.current?.(heard.trim())
      }
    }

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        setError(ERROR_TEXT[event.error] || 'Voice input stopped. Please try again.')
      }
    }

    recognition.onend = () => {
      setListening(false)
      setInterim('')
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      // it was already started
    }
  }, [])

  const stop = useCallback(() => recognitionRef.current?.stop(), [])

  // Stop listening when the assistant disappears
  useEffect(() => () => recognitionRef.current?.abort(), [])

  return { supported: !!SpeechRecognition, listening, interim, error, start, stop }
}