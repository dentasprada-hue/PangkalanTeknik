import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { tokenIsAdmin } from '../lib/jwt.js'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
const ADMIN_CACHE_KEY = 'pangkalan-teknik-admin-uid'

const withTimeout = (promise, ms, message) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms)
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (err) => {
        clearTimeout(timer)
        reject(err)
      },
    )
  })

export function AuthProvider({ children }) {
  // undefined = sesi masih dibaca dari AsyncStorage.
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [forceGuest, setForceGuest] = useState(false)
  const forceGuestRef = useRef(false)
  const adminClaim = tokenIsAdmin(session?.access_token)

  useEffect(() => {
    let active = true

    withTimeout(
      supabase.auth.getSession(),
      8000,
      'Sesi tidak merespons. Restart Expo dengan cache dibersihkan.',
    )
      .then(({ data }) => {
        if (active && !forceGuestRef.current) setSession(data.session || null)
      })
      .catch((err) => {
        if (active && !forceGuestRef.current) {
          setError(err.message || 'Gagal memuat sesi.')
          setSession(null)
        }
      })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active && !forceGuestRef.current) setSession(nextSession)
    })

    return () => {
      active = false
      data.subscription?.unsubscribe()
    }
  }, [])

  const loadRole = useCallback(async (userId) => {
    const roleResult = await withTimeout(
      supabase.rpc('is_admin'),
      6000,
      'Gagal memeriksa akses admin. Periksa koneksi internet.',
    )
    if (roleResult.error) throw roleResult.error
    const admin = Boolean(roleResult.data)
    setIsAdmin(admin)

    try {
      if (admin) await AsyncStorage.setItem(ADMIN_CACHE_KEY, userId)
      else await AsyncStorage.removeItem(ADMIN_CACHE_KEY)
    } catch {
      // Cache gagal ditulis tidak mengubah keputusan RLS di server.
    }

    // Profil tidak menahan splash screen; diisi setelah role selesai dicek.
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => setProfile(data || null))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true

    async function hydrate() {
      if (session === undefined) return
      if (forceGuest) {
        if (active) {
          setProfile(null)
          setIsAdmin(false)
          setError('')
          setReady(true)
        }
        return
      }
      setReady(false)
      if (!session) {
        try {
          await AsyncStorage.removeItem(ADMIN_CACHE_KEY)
        } catch {
          // Abaikan bila storage tidak tersedia.
        }
        if (active) {
          setProfile(null)
          setIsAdmin(false)
          setError('')
          setReady(true)
        }
        return
      }

      let cachedAdmin = false
      if (!adminClaim) {
        try {
          cachedAdmin = (await AsyncStorage.getItem(ADMIN_CACHE_KEY)) === session.user.id
        } catch {
          // Abaikan bila storage tidak tersedia.
        }
      }

      if (adminClaim || cachedAdmin) {
        // Claim/cache langsung dipakai; validasi server jalan di background.
        if (active) {
          setIsAdmin(true)
          setError('')
          setReady(true)
        }
        loadRole(session.user.id).catch((err) => {
          if (active) setError(err.message || 'Validasi admin gagal.')
        })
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
  }, [session?.user?.id, adminClaim, forceGuest, loadRole])

  const refresh = useCallback(async () => {
    if (!session?.user) return
    await loadRole(session.user.id)
  }, [session?.user?.id, loadRole])

  const signIn = useCallback(async ({ email, password }) => {
    const { data, error: signInError } = await withTimeout(
      supabase.auth.signInWithPassword({
        email: String(email || '').trim(),
        password: String(password || ''),
      }),
      10000,
      'Login tidak merespons. Periksa koneksi internet.',
    )
    if (signInError) throw signInError
    forceGuestRef.current = false
    setForceGuest(false)
    return data.session
  }, [])

  const forceLogin = useCallback(() => {
    // Langsung pindah ke form login tanpa menunggu signOut jaringan/storage.
    forceGuestRef.current = true
    setForceGuest(true)
    setSession(null)
    setProfile(null)
    setIsAdmin(false)
    setError('')
    setReady(true)
    supabase.auth.signOut().catch(() => {})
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
      forceLogin,
      refresh,
    }),
    [session, profile, isAdmin, ready, error, signIn, signOut, forceLogin, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}
