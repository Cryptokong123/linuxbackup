import { LoginForm } from '@/components/auth/login-form'
import { Recycle } from 'lucide-react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2035] to-[#1e3a5f] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
            <Recycle className="h-8 w-8 text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">WEEE Tracker</h1>
          <p className="text-white/60 text-sm mt-1">IT Asset Disposal Management</p>
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Sign in to your account</h2>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
