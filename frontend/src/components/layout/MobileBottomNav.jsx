import { LayoutDashboard, MessageSquareText, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'

const items = [
  { to: '/', icon: LayoutDashboard, label: 'Home', end: true },
  { to: '/expenses', icon: TrendingDown, label: 'Spend' },
  { to: '/income', icon: TrendingUp, label: 'Income' },
  { to: '/budgets', icon: PiggyBank, label: 'Budget' },
  { to: '/chat', icon: MessageSquareText, label: 'AI' },
]

export default function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-finance-bg/90 backdrop-blur-xl lg:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-2 py-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium transition',
                isActive ? 'text-white' : 'text-finance-muted'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
