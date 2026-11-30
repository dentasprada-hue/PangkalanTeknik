import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import { Platform } from 'react-native'

// Publishable key aman dipakai di APK. Keamanan data tetap dijaga RLS.
// Secret key dan kredensial ekspedisi TIDAK pernah disimpan di aplikasi.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://fnjtlujdqatbyxckfysh.supabase.co'
const publishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_CKvwifKrNGe9yHbpanM4ZA__SwrPU-u'

// Di browser biarkan auth-js memakai localStorage; di APK pakai AsyncStorage.
const storage = Platform.OS === 'web' ? undefined : AsyncStorage

export const supabase = createClient(url, publishableKey, {
  auth: {
    storage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
