import { create } from 'zustand'

export const useAdminUi = create((set) => ({
  sidebarOpen: false,
  toasts: [],
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  pushToast: (t) =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        {
          id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          ...t,
        },
      ].slice(-4),
    })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}))
