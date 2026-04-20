import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import { Recycle } from 'lucide-react'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2035] to-[#1e3a5f] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
            <Recycle className="h-8 w-8 text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">WEEE Tracker</h1>
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Reset your password</h2>
          <p className="text-sm text-gray-500 mb-6">Enter your email and we'll send you a reset link</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  )
}
