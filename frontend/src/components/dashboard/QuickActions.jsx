import { motion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, Download, MessageSquareText } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import { useUiStore } from '../../store/uiStore'

export default function QuickActions() {
  const pushToast = useUiStore((s) => s.pushToast)

  return (
    <div className="flex flex-wrap gap-3">
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        <Link to="/expenses">
          <Button size="md" className="gap-2">
            <ArrowDownLeft className="h-4 w-4" /> Add expense
          </Button>
        </Link>
      </motion.div>
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        <Link to="/income">
          <Button variant="ghost" size="md" className="gap-2">
            <ArrowUpRight className="h-4 w-4" /> Add income
          </Button>
        </Link>
      </motion.div>
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        <Link to="/chat">
          <Button variant="ghost" size="md" className="gap-2 border border-indigo-500/30">
            <MessageSquareText className="h-4 w-4 text-indigo-200" /> Ask AI
          </Button>
        </Link>
      </motion.div>
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
        <Button
          variant="outline"
          size="md"
          className="gap-2"
          onClick={() => pushToast({ title: 'Export scheduled', message: 'Your CSV report will download shortly.' })}
        >
          <Download className="h-4 w-4" /> Export report
        </Button>
      </motion.div>
    </div>
  )
}
