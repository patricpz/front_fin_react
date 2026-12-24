import {
  ArrowLeftRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Plus,
  Target,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { LayoutSwitcher } from '@/components/layout/LayoutSwitcher'
import { ROUTES } from '@/constants'
import { useLogout } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const mainNavItems = [
  { to: ROUTES.DASHBOARD, label: 'Início', icon: LayoutDashboard },
  { to: ROUTES.TRANSACTIONS, label: 'Transações', icon: ArrowLeftRight },
  { to: ROUTES.ACCOUNTS, label: 'Contas', icon: Wallet },
  { to: ROUTES.CARDS, label: 'Cartões', icon: CreditCard },
]

const managementNavItems = [
  { to: ROUTES.BUDGET, label: 'Orçamento', icon: PiggyBank },
  { to: ROUTES.GOALS, label: 'Metas', icon: Target },
  { to: ROUTES.FORECAST, label: 'Previsão de Fluxo de Caixa', icon: TrendingUp },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()

  async function handleLogout() {
    await logout.mutateAsync()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <aside
      className={cn(
        'flex h-screen w-64 flex-col border-r border-border/70 bg-card/85 backdrop-blur-xl select-none',
        className,
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b border-border/60 px-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-sm shadow-primary/25">
          <Wallet className="size-5" />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-base font-bold tracking-tight text-foreground">
            Quebra Galho
          </span>
        </div>
      </div>

      {/* Quick Action Button */}
      <div className="p-4">
        <Link
          to={ROUTES.TRANSACTION_NEW}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 px-4 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-150 hover:shadow-lg hover:shadow-primary/25 hover:brightness-105 active:scale-[0.98]"
        >
          <Plus className="size-4 stroke-[2.5]" />
          Nova transação
        </Link>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3.5 py-2">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
            Principal
          </p>
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const isActive = location.pathname === item.to
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary/12 text-primary font-semibold shadow-2xs'
                      : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground',
                  )}
                >
                  <Icon className={cn('size-4 shrink-0', isActive && 'stroke-[2.3]')} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
            Gestão
          </p>
          <nav className="space-y-1">
            {managementNavItems.map((item) => {
              const isActive = location.pathname === item.to
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary/12 text-primary font-semibold shadow-2xs'
                      : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground',
                  )}
                >
                  <Icon className={cn('size-4 shrink-0', isActive && 'stroke-[2.3]')} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Footer Area: Layout switcher + User Profile & Logout */}
      <div className="space-y-3 border-t border-border/60 bg-surface-subtle/60 p-3.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-medium text-muted-foreground">Visualização</span>
          <LayoutSwitcher compact />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border/70 bg-card p-2.5 shadow-2xs">
          <Link
            to={ROUTES.PROFILE}
            className="flex min-w-0 flex-1 items-center gap-2.5 transition-opacity hover:opacity-80"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-xs font-bold text-primary">
              {user?.name?.[0]?.toUpperCase() ?? <User className="size-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold leading-tight text-foreground">
                {user?.name ?? 'Usuário'}
              </p>
              <p className="truncate text-[11px] leading-tight text-muted-foreground">
                {user?.email ?? ''}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            title="Sair"
            aria-label="Sair"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
