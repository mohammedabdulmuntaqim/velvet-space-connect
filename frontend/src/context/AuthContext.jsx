import { createContext, useContext, useEffect, useReducer } from 'react'
import {
  getMeRequest, loginRequest, registerRequest, verifyEmailRequest,
  resendOtpRequest, logoutRequest,
} from '../services/authService'

const AuthContext = createContext()

const initialState = { user: null, loading: true }

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { user: action.payload, loading: false }
    case 'CLEAR_USER':
      return { user: null, loading: false }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Restore the session on page load
  useEffect(() => {
    getMeRequest()
      .then((data) => dispatch({ type: 'SET_USER', payload: data.user }))
      .catch(() => dispatch({ type: 'CLEAR_USER' }))
  }, [])

  // api.js fires this when a token refresh fails (session truly ended)
  useEffect(() => {
    const onLogout = () => dispatch({ type: 'CLEAR_USER' })
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  const login = async (credentials) => {
    const data = await loginRequest(credentials)
    dispatch({ type: 'SET_USER', payload: data.user })
    return data.user
  }

  // Registering does NOT log you in. It sends an OTP and returns the email.
  const register = async (formData) => {
    const data = await registerRequest(formData)
    return data.email
  }

  const verifyEmail = async ({ email, otp }) => {
    const data = await verifyEmailRequest({ email, otp })
    dispatch({ type: 'SET_USER', payload: data.user })
    return data.user
  }

  const resendOtp = (email) => resendOtpRequest(email)

  const logout = async () => {
    try {
      await logoutRequest()
    } finally {
      dispatch({ type: 'CLEAR_USER' })
    }
  }

  // Lets other pages replace the user after a change (for example a new phone number was saved)
  const updateUser = (updatedUser) => dispatch({ type: 'SET_USER', payload: updatedUser })

  return (
    <AuthContext.Provider
      value={{ ...state, login, register, verifyEmail, resendOtp, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)