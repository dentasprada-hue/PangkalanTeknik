import { decode } from 'base64-arraybuffer'

/** Baca claim JWT di perangkat tanpa request jaringan. */
export function decodeJwt(token) {
  try {
    const part = String(token || '').split('.')[1]
    if (!part) return null
    const normalized = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
    const bytes = new Uint8Array(decode(padded))
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i])
    return JSON.parse(binary)
  } catch {
    return null
  }
}

/** Role admin ditaruh di app_metadata akun Supabase Auth. */
export const tokenIsAdmin = (token) => decodeJwt(token)?.app_metadata?.role === 'admin'
