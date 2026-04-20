import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
  if (typeof window !== 'undefined') {
    // Client-side: get token from Clerk using useAuth hook
    // This will be set by the component using the apiClient
    const token = (window as any).__clerkToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

