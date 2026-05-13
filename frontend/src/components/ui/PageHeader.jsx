import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export default function PageHeader({ title, subtitle, action, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8', className)}
    >
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">{title}</h1>
        {subtitle ? <p className="mt-1 text-finance-muted text-sm md:text-base max-w-2xl">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </motion.div>
  )
}
