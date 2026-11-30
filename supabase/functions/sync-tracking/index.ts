/**
 * Edge Function: sync-tracking
 *
 * Adapter ekspedisi ada di sini, BUKAN di browser/APK. API key provider nanti
 * disimpan sebagai Secret Supabase (mis. TRACKING_API_KEY), tidak pernah
 * dikirim ke klien.
 *
 * Sekarang function sengaja mengembalikan fallback. Admin APK akan memakai
 * status manual bila menerima { fallback: true }.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

type TrackingResult = {
  ok: boolean
  fallback: boolean
  message: string
  resi?: string
  courier?: string
}

const json = (body: TrackingResult, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ ok: false, fallback: true, message: 'Method tidak didukung.' }, 405)

  const authorization = req.headers.get('Authorization')
  if (!authorization) {
    return json({ ok: false, fallback: true, message: 'Login admin diperlukan.' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const publishableKey =
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || Deno.env.get('SUPABASE_ANON_KEY')
  if (!supabaseUrl || !publishableKey) {
    return json(
      { ok: false, fallback: true, message: 'Konfigurasi Supabase di Edge Function belum lengkap.' },
      500,
    )
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authorization } },
  })
  const { data: userData, error: userError } = await userClient.auth.getUser()
  if (userError || !userData.user) {
    return json({ ok: false, fallback: true, message: 'Sesi tidak valid.' }, 401)
  }

  const { data: isAdmin, error: roleError } = await userClient.rpc('is_admin')
  if (roleError || !isAdmin) {
    return json({ ok: false, fallback: true, message: 'Hanya admin yang bisa sinkron tracking.' }, 403)
  }

  const body = await req.json().catch(() => ({}))
  const resi = String(body?.resi || '').trim()
  const courier = String(body?.courier || '').trim()

  // TODO: setelah provider dipilih, panggil endpoint provider dari sini.
  // Contoh konsep (jangan taruh API key di APK):
  //   const apiKey = Deno.env.get('TRACKING_API_KEY')
  //   const endpoint = Deno.env.get('TRACKING_ENDPOINT')
  //   const response = await fetch(`${endpoint}/${resi}?courier=${courier}`, {
  //     headers: { Authorization: `Bearer ${apiKey}` },
  //   })
  //   const data = await response.json()
  //   return json({
  //     ok: true,
  //     fallback: false,
  //     message: '',
  //     provider: 'nama-provider',
  //     status: 0,       // 0..4 sesuai STATUS_LABELS di aplikasi
  //     resi,
  //     courier,
  //     history: [{ label, description, location, time }],
  //     raw: data,
  //   })

  return json(
    {
      ok: false,
      fallback: true,
      message: 'Provider ekspedisi belum dikonfigurasi. Update status manual tetap tersedia.',
      resi,
      courier,
    },
    501,
  )
})
