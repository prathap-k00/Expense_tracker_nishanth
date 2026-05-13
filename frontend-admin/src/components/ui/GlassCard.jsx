import { cn } from '../../lib/cn'

export function GlassCard({ className, children, ...props }) {
  return (
    <div className={cn('rounded-2xl glass-panel transition-all duration-300 hover:border-white/[0.12]', className)} {...props}>
      {children}
    </div>
  )
}

export default GlassCard
