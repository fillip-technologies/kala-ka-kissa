import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'

// ⚠️ PLACEHOLDER AUTH — there is no backend yet.
// Sign-up / log-in are simulated in the browser so the UI can be built and tested.
// Passwords are NOT stored anywhere. When the API exists, replace the bodies of
// signUp / logIn / logOut / requestPasswordReset with real calls and keep the same shape:
//   user = { name, email, role }   role: 'buyer' | 'artist' | 'organiser'
const SESSION_KEY = 'kkk-user'
const ACCOUNTS_KEY = 'kkk-accounts' // demo only: remembers names/roles of accounts created here

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable — session lasts until refresh */
  }
}

const fakeNetwork = (ms = 900) => new Promise((r) => setTimeout(r, ms))
const nameFromEmail = (email) =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(' ')

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read(SESSION_KEY, null))

  useEffect(() => write(SESSION_KEY, user), [user])

  const signUp = useCallback(async ({ name, email, role }) => {
    await fakeNetwork()
    const accounts = read(ACCOUNTS_KEY, [])
    const key = email.trim().toLowerCase()
    if (accounts.some((a) => a.email === key)) {
      throw new Error('An account with this email already exists. Try logging in.')
    }
    const next = { name: name.trim(), email: key, role }
    write(ACCOUNTS_KEY, [...accounts, next])
    setUser(next)
    return next
  }, [])

  const logIn = useCallback(async ({ email }) => {
    await fakeNetwork()
    const key = email.trim().toLowerCase()
    const known = read(ACCOUNTS_KEY, []).find((a) => a.email === key)
    const next = known ?? { name: nameFromEmail(key), email: key, role: 'buyer' }
    setUser(next)
    return next
  }, [])

  const logOut = useCallback(() => setUser(null), [])

  const requestPasswordReset = useCallback(async () => {
    await fakeNetwork(700)
  }, [])

  const value = useMemo(
    () => ({ user, isLoggedIn: !!user, signUp, logIn, logOut, requestPasswordReset }),
    [user, signUp, logIn, logOut, requestPasswordReset]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
