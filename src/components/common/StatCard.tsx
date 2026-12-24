import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: string
  variant?: 'default' | 'income' | 'expense' | 'primary'
}

const variantStyles = {
  default: 'text-foreground',
  income: 'text-income',
  expense: 'text-expense',
  primary: 'text-primary',
}

const iconStyles = {
  default: 'bg-secondary text-foreground',
  income: 'bg-income/12 text-income',
  expense: 'bg-expense/12 text-expense',
  primary: 'bg-primary/12 text-primary',
}

export function StatCard({ title, value, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  return (
    <Card className="hover:shadow-elevated">
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <p
            className={cn(
              'truncate text-lg font-bold tracking-tight tabular-nums sm:text-xl',
              variantStyles[variant],
            )}
          >
            {value}
          </p>
          {trend && <p className="text-xs text-muted-foreground">{trend}</p>}
        </div>
        <div className={cn('shrink-0 rounded-xl p-2.5', iconStyles[variant])}>
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}
