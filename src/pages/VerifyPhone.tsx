import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import OTPInput from '../components/common/OTPInput'
import { sendOTP, verifyOTP, resendOTP } from '../services/smsService'
import { toast } from 'sonner'
import { Smartphone, Lightbulb, ArrowLeft } from 'lucide-react'

export default function VerifyPhone() {
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()

  const [phone, setPhone] = useState(user?.phone || '')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (!otpSent) return
    if (timeLeft === 0) {
      setCanResend(true)
      return
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => clearInterval(timer)
  }, [otpSent, timeLeft])

  if (!user) return null

  if (user.isPhoneVerified) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
          <Smartphone className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Phone already verified</h1>
        <p className="text-gray-600 mb-6">Your phone number is already confirmed on your account.</p>
        <button
          onClick={() => navigate('/profile')}
          className="text-[#755757] font-semibold hover:text-[#5a4242]"
        >
          Back to Profile
        </button>
      </div>
    )
  }

  const handleSend = async () => {
    if (!phone.trim()) {
      toast.warning('Please enter a phone number')
      return
    }
    setSending(true)
    const result = await sendOTP(phone)
    setSending(false)
    if (result.success) {
      toast.success('Verification code sent')
      setOtpSent(true)
      setTimeLeft(60)
      setCanResend(false)
    } else {
      toast.error(result.error || 'Failed to send code')
    }
  }

  const handleResend = async () => {
    if (!canResend) return
    setSending(true)
    const result = await resendOTP(phone)
    setSending(false)
    if (result.success) {
      toast.success('New code sent')
      setTimeLeft(60)
      setCanResend(false)
      setOtp('')
    } else {
      toast.error(result.error || 'Failed to resend code')
    }
  }

  const handleVerify = async () => {
    if (otp.length !== 6) return
    setVerifying(true)
    const verified = await verifyOTP(phone, otp)
    setVerifying(false)
    if (verified) {
      toast.success('Phone verified!')
      await refreshUser()
      navigate('/profile')
    } else {
      toast.error('Incorrect or expired code')
      setOtp('')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <button
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm font-medium mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Profile
      </button>

      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#755757]/10 rounded-full mb-4">
          <Smartphone className="w-7 h-7 text-[#755757]" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verify your phone</h1>
        <p className="text-gray-600 text-sm">
          {otpSent ? (
            <>
              We sent a 6-digit code to <span className="font-semibold text-gray-900">{phone}</span>
            </>
          ) : (
            'Add an extra layer of trust to your account'
          )}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8">
        {!otpSent ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#755757] outline-none"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={sending}
              className="w-full px-6 py-3 bg-linear-to-r from-[#755757] to-[#5a4242] text-white rounded-lg hover:bg-[#5a4242] transition font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Code'
              )}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <OTPInput value={otp} onChange={setOtp} disabled={verifying} />
            </div>

            <div className="text-center mb-6">
              {!canResend ? (
                <p className="text-sm text-gray-600">
                  Resend code in <span className="font-bold text-[#755757]">{timeLeft}s</span>
                </p>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={sending}
                  className="text-sm text-[#755757] hover:text-[#5a4242] font-semibold"
                >
                  {sending ? 'Sending...' : 'Resend Code'}
                </button>
              )}
            </div>

            <button
              onClick={handleVerify}
              disabled={otp.length !== 6 || verifying}
              className="w-full px-6 py-3 bg-linear-to-r from-[#755757] to-[#5a4242] text-white rounded-lg hover:bg-[#5a4242] transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {verifying ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Phone Number'
              )}
            </button>
          </>
        )}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
        <Lightbulb className="w-4 h-4 text-yellow-600 mt-0.5 flex-0" />
        <p className="text-sm text-yellow-800">
          This step is optional — you can always verify your phone later from your profile.
        </p>
      </div>
    </div>
  )
}