import { createContext, useContext, useEffect, useState } from 'react'
import { apiFetch } from '../utils/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [ready, setReady] = useState(false)

  // Restore session on first load.
  useEffect(() => {
    const storedToken = localStorage.getItem('pinecone_token')
    const storedUser = localStorage.getItem('pinecone_user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setReady(true)
  }, [])

  function persistSession(nextToken, nextUser) {
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem('pinecone_token', nextToken)
    localStorage.setItem('pinecone_user', JSON.stringify(nextUser))
  }

  async function login(email, password) {
    const data = await apiFetch('/auth/login', { method: 'POST', body: { email, password } })
    persistSession(data.token, data.user)
    return data.user
  }

  async function register(firstName, lastName, email, password) {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: { firstName, lastName, email, password },
    })
    persistSession(data.token, data.user)
    return data.user
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem('pinecone_token')
    localStorage.removeItem('pinecone_user')
  }

  async function deleteAccount(password) {
    await apiFetch('/auth/me', { method: 'DELETE', token, body: { password } })
    logout()
  }

  return (
    <AuthContext.Provider value={{ user, token, ready, login, register, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
