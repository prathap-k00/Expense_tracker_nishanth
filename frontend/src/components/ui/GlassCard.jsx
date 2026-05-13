import { cn } from '../../lib/cn'

export default function GlassCard({ className, children, hover = true, as: Component = 'div', ...props }) {
  return (
    <Component
      className={cn(
        'rounded-2xl glass-panel transition-all duration-300',
        hover && 'hover:border-white/[0.12] hover:shadow-glow-sm',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
