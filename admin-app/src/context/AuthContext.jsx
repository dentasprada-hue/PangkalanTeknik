import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // undefined = sesi masih dibaca dari AsyncStorage.
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data.session || null)
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Gagal memuat sesi.')
          setSession(null)
        }
      })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession)
    })

    return () => {
      active = false
      data.subscription?.unsubscribe()
    }
  }, [])

  const loadRole = useCallback(async (userId) => {
    const [profileResult, roleResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.rpc('is_admin'),
    ])
    if (profileResult.error) throw profileResult.error
    if (roleResult.error) throw roleResult.error
    setProfile(profileResult.data || null)
    setIsAdmin(Boolean(roleResult.data))
  }, [])

  useEffect(() => {
    let active = true

    async function hydrate() {
      if (session === undefined) return
      setReady(false)
      if (!session) {
        setProfile(null)
        setIsAdmin(false)
        setError('')
        setReady(true)
        return
      }
      try {
        await loadRole(session.user.id)
        if (active) setError('')
      } catch (err) {
        if (active) {
          setIsAdmin(false)
          setError(err.message || 'Gagal memeriksa akses admin.')
        }
      } finally {
        if (active) setReady(true)
      }
    }

    hydrate()
    return () => {
      active = false
    }
  }, [session?.user?.id, loadRole])

  const refresh = useCallback(async () => {
    if (!session?.user) return
    await loadRole(session.user.id)
  }, [session?.user?.id, loadRole])

  const signIn = useCallback(async ({ email, password }) => {
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || ''),
    })
    if (signInError) throw signInError
    return data.session
  }, [])

  const signOut = useCallback(async () => {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) throw signOutError
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      profile,
      isAdmin,
      ready,
      error,
      signIn,
      signOut,
      refresh,
    }),
    [session, profile, isAdmin, ready, error, signIn, signOut, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}
