import { supabase } from '../lib/supabaseClient'

export interface SMSResponse {
  success: boolean
  error?: string
}

export async function sendOTP(phone: string): Promise<SMSResponse> {
  const { data, error } = await supabase.functions.invoke('send-otp', { body: { phone } })
  if (error) return { success: false, error: error.message }
  if (data?.error) return { success: false, error: data.error }
  return { success: true }
}

export async function verifyOTP(phone: string, code: string): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke('verify-otp', { body: { phone, code } })
  if (error || data?.error || !data?.success) return false
  return true
}

export async function resendOTP(phone: string): Promise<SMSResponse> {
  return sendOTP(phone)
}