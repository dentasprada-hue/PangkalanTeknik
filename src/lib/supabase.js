import { createClient } from '@supabase/supabase-js'

// Publishable key sengaja dipakai di browser. Keamanan data dijaga RLS,
// bukan dengan menyembunyikan key ini. Secret key TIDAK pernah dipakai di sini.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://fnjtlujdqatbyxckfysh.supabase.co'
const publishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_CKvwifKrNGe9yHbpanM4ZA__SwrPU-u'

export const supabase = createClient(url, publishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
