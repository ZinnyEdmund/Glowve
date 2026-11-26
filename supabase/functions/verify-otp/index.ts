import { serve } from 'https://deno.land/std@0.203.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) throw new Error('Missing authorization header')

    const userClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user }, error: userErr } = await userClient.auth.getUser()
    if (userErr || !user) throw new Error('Not authenticated')

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { phone, code } = await req.json()
    if (!phone || !code) return json({ error: 'Phone and code are required' }, 400)

    const { data: record, error: findErr } = await admin
      .from('otp_verifications')
      .select('id, provider_pin_id, expires_at, verified, attempts')
      .eq('phone', phone)
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (findErr) throw findErr

    if (!record) {
      return json({ success: false, error: 'No pending verification found. Please request a new code.' }, 200)
    }
    if (new Date(record.expires_at).getTime() < Date.now()) {
      return json({ success: false, error: 'This code has expired. Please request a new one.' }, 200)
    }
    if (record.attempts >= 5) {
      return json({ success: false, error: 'Too many incorrect attempts. Please request a new code.' }, 200)
    }

    const termiiRes = await fetch('https://api.ns.termii.com/api/sms/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: Deno.env.get('TERMII_API_KEY'),
        pin_id: record.provider_pin_id,
        pin: code,
      }),
    })
    const termiiData = await termiiRes.json()
    const isVerified = termiiRes.ok && String(termiiData.verified).toLowerCase() === 'true'

    if (!isVerified) {
      await admin.from('otp_verifications').update({ attempts: record.attempts + 1 }).eq('id', record.id)
      return json({ success: false, error: 'Incorrect or expired code' }, 200)
    }

    await admin.from('otp_verifications').update({ verified: true }).eq('id', record.id)
    await admin.from('profiles').update({ phone, phone_verified: true }).eq('id', user.id)

    return json({ success: true }, 200)
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Verification failed' }, 500)
  }
})