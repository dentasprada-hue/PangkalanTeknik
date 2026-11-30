import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

// Publishable key aman dipakai di APK. Keamanan data tetap dijaga RLS.
// Secret key dan kredensial ekspedisi TIDAK pernah disimpan di aplikasi.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://fnjtlujdqatbyxckfysh.supabase.co'
const publishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_CKvwifKrNGe9yHbpanM4ZA__SwrPU-u'

export const supabase = createClient(url, publishableKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
