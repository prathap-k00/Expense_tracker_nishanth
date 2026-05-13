import { create } from 'zustand'

export const useUiStore = create((set) => ({
  sidebarOpen: false,
  chatSidebarOpen: true,
  notificationsOpen: false,
  profileOpen: false,
  onboardingOpen: false,
  toasts: [],
  initUi: () => {
    try {
      const done = localStorage.getItem('financeos_onboarding_done')
      if (!done) set({ onboardingOpen: true })
    } catch {
      /* ignore */
    }
  },
  completeOnboarding: () => {
    try {
      localStorage.setItem('financeos_onboarding_done', '1')
    } catch {
      /* ignore */
    }
    set({ onboardingOpen: false })
  },
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setChatSidebarOpen: (v) => set({ chatSidebarOpen: v }),
  toggleChatSidebar: () => set((s) => ({ chatSidebarOpen: !s.chatSidebarOpen })),
  setNotificationsOpen: (v) => set({ notificationsOpen: v }),
  setProfileOpen: (v) => set({ profileOpen: v }),
  pushToast: (toast) =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        {
          id:
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          ...toast,
        },
      ].slice(-5),
    })),
  dismissToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),
}))
