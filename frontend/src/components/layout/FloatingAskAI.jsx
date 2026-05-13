import { motion } from 'framer-motion'
import { MessageSquareText, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function FloatingAskAI() {
  return (
    <motion.div
      className="fixed bottom-24 right-4 z-[45] md:bottom-8 md:right-8"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
    >
      <Link
        to="/chat"
        className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-gradient-primary px-5 py-3 text-sm font-semibold text-white shadow-glow"
      >
        <span className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
          <span className="absolute -inset-10 rotate-12 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-xl" />
        </span>
        <MessageSquareText className="relative h-5 w-5" />
        <span className="relative hidden sm:inline">Ask AI</span>
        <Sparkles className="relative h-4 w-4 opacity-90" />
      </Link>
    </motion.div>
  )
}
