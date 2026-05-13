import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAdminAuth = create(
  persist(
    (set) => ({
      apiKey: '',
      role: 'super_admin',
      displayLabel: 'Administrator',
      setApiKey: (apiKey, profile = {}) =>
        set({
          apiKey,
          role: profile.role ?? 'super_admin',
          displayLabel: profile.label ?? 'Administrator',
        }),
      logout: () =>
        set({
          apiKey: '',
          role: '',
          displayLabel: '',
        }),
    }),
    { name: 'financeos-admin-key' }
  )
)
