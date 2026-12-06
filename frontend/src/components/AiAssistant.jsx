import { useEffect, useRef, useState } from 'react'
import { useMatch, useNavigate } from 'react-router-dom'
import { Sparkles, Minus, X, Mic, Square, Send, Volume2, VolumeX } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import useSpeechRecognition from '../hooks/useSpeechRecognition'
import { askAssistant } from '../services/aiService'
import { resolveTarget, isSafeSearchPath } from '../utils/assistantTargets'
import { speak, stopSpeaking, canSpeak } from '../utils/speak'
import getErrorMessage from '../utils/getErrorMessage'

const SPEAK_KEY = 'vsc-assistant-speak'
const readSpeakSetting = () => {
  try {
    return localStorage.getItem(SPEAK_KEY) !== 'off'
  } catch {
    return true
  }
}
const saveSpeakSetting = (on) => {
  try {
    localStorage.setItem(SPEAK_KEY, on ? 'on' : 'off')
  } catch {
    // storage is not available: that is fine
  }
}

const GENERAL_HINTS = [
  'Open villas',
  'Show farmhouses in Hyderabad',
  'Find properties below 5000 rupees',
  'Go to my wishlist',
]
const PROPERTY_HINTS = [
  'What amenities does it have?',
  'What is the cancellation policy?',
  'How does booking work?',
]

function Waveform() {
  return (
    <div className="flex h-6 items-center gap-1" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <span
          key={i}
          className="wave-bar h-full w-1 rounded-full bg-velvet"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  )
}

export default function AiAssistant() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // On a property page, the assistant answers about THAT property
  const propertyMatch = useMatch('/property/:id')
  const rawId = propertyMatch?.params.id || ''
  const propertyId = /^[a-f\d]{24}$/i.test(rawId) ? rawId : undefined

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [speakOn, setSpeakOn] = useState(readSpeakSetting)
  const nextId = useRef(1)
  const endRef = useRef(null)

  const addMessage = (from, body) =>
    setMessages((list) => [...list, { id: nextId.current++, from, text: body }])

  // Go to a page. On a phone the panel would cover the page, so it folds away.
  const go = (path, after) => {
    navigate(path, after ? { state: { from: { pathname: after } } } : undefined)
    if (window.innerWidth < 640) setOpen(false)
  }

  // Turns the server's answer into ONE safe thing to do, and returns the sentence to show
  const handleAction = (action) => {
    if (action.type === 'navigate') {
      const result = resolveTarget(action.target, user)
      if (result.path) go(result.path, result.after)
      return result.message || action.message
    }

    if (action.type === 'search' && isSafeSearchPath(action.path)) {
      go(action.path)
      return action.message
    }

    if (action.type === 'reply') return action.message
    return "Sorry, I didn't understand that."
  }

  const send = async (raw, viaVoice = false) => {
    const message = raw.trim()
    if (!message || sending) return

    stopSpeaking()
    setText('')
    addMessage('user', message)
    setSending(true)

    try {
      const { action } = await askAssistant({ message, ...(propertyId ? { propertyId } : {}) })
      const reply = handleAction(action)
      addMessage('assistant', reply)
      if (viaVoice && speakOn) speak(reply) // spoken questions get spoken answers
    } catch (error) {
      addMessage('assistant', getErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  const { supported, listening, interim, error, start, stop } = useSpeechRecognition({
    onFinal: (spoken) => send(spoken, true),
  })

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending, open])

  const toggleMic = () => {
    if (listening) {
      stop()
    } else {
      stopSpeaking()
      start()
    }
  }

  const toggleSpeak = () => {
    const next = !speakOn
    setSpeakOn(next)
    saveSpeakSetting(next)
    if (!next) stopSpeaking()
  }

  // Minimize keeps the conversation. Close clears it.
  const close = () => {
    setOpen(false)
    setMessages([])
    setText('')
    stop()
    stopSpeaking()
  }

  const hints = propertyId ? [...PROPERTY_HINTS, GENERAL_HINTS[0]] : GENERAL_HINTS

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="AI assistant"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
          }}
          className="fixed bottom-24 right-4 z-40 flex h-[32rem] max-h-[75vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-surface shadow-2xl sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-velvet px-4 py-3 text-white">
            <p className="flex items-center gap-2 font-semibold">
              <Sparkles size={18} /> Velvet Assistant
            </p>
            <div className="flex items-center gap-1">
              {canSpeak && (
                <button
                  onClick={toggleSpeak}
                  aria-label={speakOn ? 'Turn voice replies off' : 'Turn voice replies on'}
                  className="rounded-full p-1.5 hover:bg-white/20"
                >
                  {speakOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
              )}
              <button onClick={() => setOpen(false)} aria-label="Minimize" className="rounded-full p-1.5 hover:bg-white/20">
                <Minus size={18} />
              </button>
              <button onClick={close} aria-label="Close and clear" className="rounded-full p-1.5 hover:bg-white/20">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Conversation */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.length === 0 && (
              <>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-tint px-3 py-2">
                  Hi! Ask me to open a page, search for a space, or answer a question
                  {propertyId ? ' about this property' : ''}.
                </div>
                <div className="flex flex-wrap gap-2">
                  {hints.map((hint) => (
                    <button
                      key={hint}
                      onClick={() => send(hint)}
                      className="rounded-full border border-velvet/40 px-3 py-1 text-xs font-medium text-velvet transition hover:bg-tint"
                    >
                      {hint}
                    </button>
                  ))}
                </div>
              </>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 ${
                  m.from === 'user'
                    ? 'ml-auto rounded-tr-sm bg-velvet text-white'
                    : 'rounded-tl-sm bg-tint'
                }`}
              >
                {m.text}
              </div>
            ))}

            {sending && <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-tint px-3 py-2 text-ink/60">Thinking...</div>}
            <div ref={endRef} />
          </div>

          {/* Listening animation and messages */}
          {listening && (
            <div className="flex items-center gap-3 border-t border-ink/10 px-4 py-2 text-xs text-ink/70">
              <Waveform /> Listening... speak now
            </div>
          )}
          {error && <p className="px-4 pb-1 text-xs text-red-500">{error}</p>}
          {!supported && (
            <p className="px-4 pb-1 text-xs text-ink/60">
              Voice input is not supported in this browser (try Chrome or Edge). You can type instead.
            </p>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
            className="flex items-center gap-2 border-t border-ink/10 p-3"
          >
            {supported && (
              <button
                type="button"
                onClick={toggleMic}
                aria-label={listening ? 'Stop listening' : 'Speak'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${
                  listening ? 'animate-pulse bg-red-500' : 'bg-velvet'
                }`}
              >
                {listening ? <Square size={16} /> : <Mic size={18} />}
              </button>
            )}

            <input
              value={listening ? interim : text}
              onChange={(e) => setText(e.target.value)}
              readOnly={listening}
              maxLength={500}
              placeholder={listening ? 'Listening...' : 'Type or tap the microphone'}
              className="input !py-2"
              aria-label="Message"
            />

            <button
              type="submit"
              disabled={sending || listening || !text.trim()}
              aria-label="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-velvet text-white disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* The floating button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Minimize the assistant' : 'Open the AI assistant'}
        className={`fixed bottom-5 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-velvet text-white shadow-xl transition hover:scale-105 sm:right-6 ${
          listening ? 'animate-pulse ring-4 ring-velvet/40' : ''
        }`}
      >
        {open ? <Minus size={24} /> : supported ? <Mic size={24} /> : <Sparkles size={24} />}
      </button>
    </>
  )
}