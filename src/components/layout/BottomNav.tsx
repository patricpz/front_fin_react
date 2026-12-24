import {
  ArrowLeftRight,
  LayoutDashboard,
  Plus,
  User,
  Wallet,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants'
import { useLayout } from '@/hooks/useLayout'
import { cn } from '@/lib/utils'

const navItems = [
  { to: ROUTES.DASHBOARD, label: 'Início', icon: LayoutDashboard },
  { to: ROUTES.TRANSACTIONS, label: 'Transações', icon: ArrowLeftRight },
  { to: ROUTES.ACCOUNTS, label: 'Contas', icon: Wallet },
  { to: ROUTES.PROFILE, label: 'Perfil', icon: User },
]

export function BottomNav() {
  const { isWeb } = useLayout()
  const location = useLocation()

  if (isWeb) {
    return null
  }

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-card/90 backdrop-blur-xl supports-[backdrop-filter]:bg-card/80"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
        {navItems.slice(0, 2).map((item) => {
          const isActive = location.pathname === item.to
          const Icon = item.icon

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'group relative flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                  isActive ? 'bg-primary/12 text-primary' : 'group-hover:bg-accent/60',
                )}
              >
                <Icon className={cn('size-[18px]', isActive && 'stroke-[2.3]')} />
              </div>
              <span>{item.label}</span>
            </Link>
          )
        })}

        <Link
          to={ROUTES.TRANSACTION_NEW}
          className="-mt-6 mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/85 text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background transition-all duration-150 hover:scale-105 hover:shadow-xl active:scale-95"
          aria-label="Nova transação"
        >
          <Plus className="size-6 stroke-[2.5]" />
        </Link>

        {navItems.slice(2).map((item) => {
          const isActive = location.pathname === item.to
          const Icon = item.icon

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'group relative flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                  isActive ? 'bg-primary/12 text-primary' : 'group-hover:bg-accent/60',
                )}
              >
                <Icon className={cn('size-[18px]', isActive && 'stroke-[2.3]')} />
              </div>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
