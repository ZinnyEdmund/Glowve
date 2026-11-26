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

// Termii generally expects numbers without a leading '+', and Nigerian
// local-format numbers (0801...) need the '0' swapped for the country code.
function normalizePhoneForTermii(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '234' + digits.slice(1)
  return digits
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

    const { phone } = await req.json()
    if (!phone || typeof phone !== 'string') return json({ error: 'A valid phone number is required' }, 400)

    // Basic abuse protection — don't allow another send within 60s.
    const sixtySecondsAgo = new Date(Date.now() - 60_000).toISOString()
    const { data: recent } = await admin
      .from('otp_verifications')
      .select('id')
      .eq('phone', phone)
      .gte('created_at', sixtySecondsAgo)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (recent) {
      return json({ error: 'Please wait a minute before requesting another code' }, 429)
    }

    const termiiRes = await fetch('https://api.ns.termii.com/api/sms/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: Deno.env.get('TERMII_API_KEY'),
        message_type: 'NUMERIC',
        to: normalizePhoneForTermii(phone),
        from: Deno.env.get('TERMII_SENDER_ID') ?? 'Termii',
        channel: 'generic',
        pin_attempts: 5,
        pin_time_to_live: 10,
        pin_length: 6,
        pin_placeholder: '< 1234 >',
        message_text: 'Your Glowve verification code is < 1234 >. It expires in 10 minutes.',
      }),
    })

    const termiiData = await termiiRes.json()
    if (!termiiRes.ok || !termiiData.pinId) {
      console.error('Termii send error:', termiiData)
      return json({ error: termiiData.message || 'Failed to send verification code' }, 502)
    }

    const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString()
    const { error: insertErr } = await admin.from('otp_verifications').insert({
      phone,
      code_hash: '', // unused with Termii-managed pins; kept only for schema compatibility
      provider_pin_id: termiiData.pinId,
      expires_at: expiresAt,
    })
    if (insertErr) throw insertErr

    return json({ success: true }, 200)
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Failed to send verification code' }, 500)
  }
})