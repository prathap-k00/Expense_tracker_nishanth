import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAdminAuth = create(
  persist(
    (set) => ({
      apiKey: '',
      setApiKey: (apiKey) => set({ apiKey }),
      logout: () => set({ apiKey: '' }),
    }),
    { name: 'financeos-admin-key' }
  )
)
