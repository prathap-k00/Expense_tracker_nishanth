import { cn } from '../../lib/cn'

const variants = {
  primary:
    'bg-gradient-primary text-white shadow-glow hover:opacity-95 active:scale-[0.98]',
  ghost: 'bg-white/[0.06] border border-white/[0.08] text-white hover:bg-white/[0.1]',
  outline: 'border border-white/[0.12] text-white hover:bg-white/[0.06]',
  danger: 'bg-finance-danger/90 text-white hover:bg-finance-danger',
}

export default function Button({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  children,
  ...props
}) {
  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-xl',
    md: 'px-4 py-2.5 text-sm font-medium rounded-xl',
    lg: 'px-5 py-3 text-base font-medium rounded-2xl',
    icon: 'p-2.5 rounded-xl',
  }
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
