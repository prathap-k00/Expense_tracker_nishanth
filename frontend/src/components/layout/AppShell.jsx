import { AnimatePresence, motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import FloatingAskAI from './FloatingAskAI'
import MobileBottomNav from './MobileBottomNav'
import OnboardingWalkthrough from './OnboardingWalkthrough'
import Sidebar from './Sidebar'
import TopNavbar from './TopNavbar'
import ToastViewport from '../ui/ToastViewport'

export default function AppShell() {
  const location = useLocation()
  const hideFab = location.pathname === '/chat'

  return (
    <div className="min-h-screen bg-finance-bg bg-gradient-mesh">
      <Sidebar />
      <div className="flex min-h-screen flex-col lg:pl-72">
        <TopNavbar />
        <main className="flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      {!hideFab ? <FloatingAskAI /> : null}
      <MobileBottomNav />
      <ToastViewport />
      <OnboardingWalkthrough />
    </div>
  )
}
