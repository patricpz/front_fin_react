import { UserCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ROUTES } from '@/constants'
import { useLayout } from '@/hooks/useLayout'
import { useAuthStore } from '@/store/authStore'
import { NotificationBell } from '@/features/notifications/NotificationBell'

interface HeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
}

export function Header({ title, subtitle, action }: HeaderProps) {
  const user = useAuthStore((state) => state.user)
  const { isWeb } = useLayout()

  if (isWeb) {
    return (
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 text-sm capitalize text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          {action}
        </div>
      </div>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            Olá, <span className="text-foreground/80">{user?.name?.split(' ')[0] ?? 'Usuário'}</span>
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && (
            <p className="truncate text-xs capitalize text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {action}
          <NotificationBell />
          <Link
            to={ROUTES.PROFILE}
            className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary transition-colors hover:bg-primary/15"
            aria-label="Perfil"
          >
            <UserCircle2 className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  )
}
