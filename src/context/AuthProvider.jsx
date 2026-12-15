import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { apiRequest, PUBLIC_ENDPOINTS } from '../api/client'

// Website accounts (buyer / artist / organiser) authenticate against the backend.
// The JWT lives in the HTTP-only `kkk_user` cookie, so nothing is kept in localStorage:
// the session is restored on page load by asking /api/auth/me.
//   user = { id, name, email, role, status }   role: 'buyer' | 'artist' | 'organiser'
// Admin & vendor accounts are separate: they sign in at /admin/login.
const request = (path, method = 'GET', body) => apiRequest(path, { method, body })

// express-validator responses say e.g. "Invalid email"; make them readable.
const FIELD_MESSAGES = {
  name: 'Enter your full name (2–100 characters).',
  email: 'Enter a valid email address.',
  password: 'Password must be 8–72 characters and include a number.',
  role: 'Choose how you are joining.',
  agree: 'Please accept the terms to continue.',
}
function friendly(error) {
  if (error.status === 422 && error.errors?.length) {
    error.message = FIELD_MESSAGES[error.errors[0].path] || error.message
  }
  if (error.status === 409) error.message = 'An account with this email already exists. Try logging in.'
  return error
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [phone, setPhone] = useState('')
  const [ready, setReady] = useState(false)

  // Restore the session from the cookie.
  useEffect(() => {
    let live = true
    request(PUBLIC_ENDPOINTS.AUTH_ME)
      .then((data) => {
        if (!live) return
        setUser(data.user)
        setPhone(data.phone || '')
      })
      .catch(() => {
        if (!live) return
        setUser(null)
        setPhone('')
      })
      .finally(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [])

  const logIn = useCallback(async ({ email, password, remember = false }) => {
    try {
      const data = await request(PUBLIC_ENDPOINTS.AUTH_LOGIN, 'POST', {
        email: email.trim(),
        password,
        remember: remember === true,
      })
      setUser(data.user)
      setPhone(data.phone || '')
      return data.user
    } catch (error) {
      throw friendly(error)
    }
  }, [])

  // Buyers are approved immediately and logged in. Artists and organisers wait for
  // admin approval, so they are not logged in: { pending: true, redirectToAdmin, message } is returned.
  const signUp = useCallback(
    async ({ name, email, phone: inputPhone = '', password, role, agree }) => {
      try {
        const data = await request(PUBLIC_ENDPOINTS.AUTH_SIGNUP, 'POST', {
          name: name.trim(),
          email: email.trim(),
          phone: inputPhone.trim(),
          password,
          role,
          agree: agree ? 'true' : 'false',
        })
        if (data.user?.status === 'APPROVED') {
          const loggedIn = await logIn({ email, password })
          setPhone(data.phone || inputPhone.trim())
          return { user: loggedIn, pending: false, message: data.message }
        }
        return {
          user: null,
          pending: true,
          redirectToAdmin: data.redirectToAdmin || '',
          message: data.message,
        }
      } catch (error) {
        throw friendly(error)
      }
    },
    [logIn]
  )

  const logOut = useCallback(async () => {
    setUser(null)
    setPhone('')
    try {
      await request(PUBLIC_ENDPOINTS.AUTH_LOGOUT, 'POST')
    } catch {
      /* cookie may already be gone; the UI is logged out either way */
    }
  }, [])

  const clearSession = useCallback(() => {
    setUser(null)
    setPhone('')
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const data = await request(PUBLIC_ENDPOINTS.AUTH_ME)
      setUser(data.user)
      setPhone(data.phone || '')
      return data.user
    } catch {
      return null
    }
  }, [])

  const savePhone = useCallback(async (nextPhone) => {
    const data = await request(PUBLIC_ENDPOINTS.AUTH_PHONE, 'POST', { phone: String(nextPhone || '').trim() })
    setPhone(data.phone || '')
    return data
  }, [])

  // The backend has no password-reset endpoint yet; this keeps the UI flow working.
  const requestPasswordReset = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 700))
  }, [])

  const value = useMemo(
    () => ({
      user,
      phone,
      ready,
      isLoggedIn: !!user,
      signUp,
      logIn,
      logOut,
      clearSession,
      refreshUser,
      savePhone,
      requestPasswordReset,
    }),
    [user, phone, ready, signUp, logIn, logOut, clearSession, refreshUser, savePhone, requestPasswordReset]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
