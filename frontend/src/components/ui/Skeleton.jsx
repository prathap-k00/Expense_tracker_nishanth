import { cn } from '../../lib/cn'

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-white/[0.08]', className)} />
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl glass-panel p-5 space-y-3">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-20 w-full" />
    </div>
  )
}
