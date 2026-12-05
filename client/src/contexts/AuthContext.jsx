import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../api/auth'

const AuthContext = createContext(null)
const normalizeUser = user => ({ ...user, name: user.name || user.fullName, organisation: user.organisation || user.organization })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('proofpass_token'))
  const [loading, setLoading] = useState(true)

  const restoreSession = useCallback(async () => {
    const stored = localStorage.getItem('proofpass_token')
    if (!stored) {
      setLoading(false)
      return
    }
    try {
      const res = await authAPI.me()
      setUser(normalizeUser(res.data.user || res.data))
      setToken(stored)
    } catch {
      localStorage.removeItem('proofpass_token')
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  useEffect(() => {
    const expire = () => { setToken(null); setUser(null) }
    window.addEventListener('proofpass:session-expired', expire)
    return () => window.removeEventListener('proofpass:session-expired', expire)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login(email, password)
    const { accessToken: t, user } = res.data
    const u = normalizeUser(user)
    localStorage.setItem('proofpass_token', t)
    setToken(t)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (data) => {
    const res = await authAPI.register(data)
    const { accessToken: t, user } = res.data
    const u = normalizeUser(user)
    localStorage.setItem('proofpass_token', t)
    setToken(t)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try { await authAPI.logout() } catch {}
    localStorage.removeItem('proofpass_token')
    setToken(null)
    setUser(null)
    window.location.href = '/login'
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
