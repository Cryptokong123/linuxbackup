'use client'

import { useEffect, useState } from 'react'
import { useUser, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api-client'

interface EmailAccount {
  id: string
  email: string
  provider: string
  isActive: boolean
  lastScannedAt: string | null
}

interface SubscriptionStatus {
  tier: string
  status: string
  unsubscribesUsed: number
  unsubscribesLimit: number | null
  isUnlimited: boolean
}

export default function DashboardPage() {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [emailAccounts, setEmailAccounts] = useState<EmailAccount[]>([])
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
    }
  }, [isLoaded, user, router])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    try {
      // Get token and set it globally for apiClient
      const token = await getToken()
      if (token) {
        (window as any).__clerkToken = token
      }
      
      const [accountsRes, subRes] = await Promise.all([
        apiClient.get('/email-accounts'),
        apiClient.get('/subscription/status'),
      ])
      setEmailAccounts(accountsRes.data.emailAccounts)
      setSubscription(subRes.data)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isLoaded || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-indigo-600">InboxNuke</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">{user?.emailAddresses[0]?.emailAddress}</span>
              <button
                onClick={() => router.push('/sign-out')}
                className="px-4 py-2 text-gray-600 hover:text-gray-900"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
          <p className="text-gray-600">Welcome back, {user?.firstName || 'there'}!</p>
        </div>

        {subscription && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h3 className="text-xl font-semibold mb-4">Subscription Status</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Current Tier</p>
                <p className="text-2xl font-bold text-indigo-600">{subscription.tier}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Unsubscribes Used</p>
                <p className="text-2xl font-bold">
                  {subscription.unsubscribesUsed}
                  {!subscription.isUnlimited && ` / ${subscription.unsubscribesLimit}`}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Status</p>
                <p className="text-2xl font-bold text-green-600">{subscription.status}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold">Connected Email Accounts</h3>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
              + Connect Email
            </button>
          </div>

          {emailAccounts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No email accounts connected yet</p>
              <p className="text-sm text-gray-500">
                Connect your first email account to start cleaning your inbox
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {emailAccounts.map((account) => (
                <div
                  key={account.id}
                  className="border rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">{account.email}</p>
                    <p className="text-sm text-gray-600">
                      {account.provider} • {account.isActive ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                    Scan Inbox
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
