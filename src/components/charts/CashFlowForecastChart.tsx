import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertTriangle, Calendar, TrendingDown, TrendingUp } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCompactCurrency, formatCurrency } from '@/utils/formatCurrency'
import type { CashFlowForecastResult } from '@/utils/cashFlowForecast'

interface CashFlowForecastChartProps {
  forecast: CashFlowForecastResult
}

type HorizonOption = 30 | 60 | 90

export function CashFlowForecastChart({ forecast }: CashFlowForecastChartProps) {
  const [selectedHorizon, setSelectedHorizon] = useState<HorizonOption>(90)

  const chartData = useMemo(
    () => forecast.points.slice(0, selectedHorizon + 1),
    [forecast.points, selectedHorizon],
  )

  const horizonSummaries = [
    { label: '30 dias', summary: forecast.horizons.days30 },
    { label: '60 dias', summary: forecast.horizons.days60 },
    { label: '90 dias', summary: forecast.horizons.days90 },
  ]

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="size-4 text-primary" />
            Previsão de Fluxo de Caixa
          </CardTitle>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Projeção baseada no saldo atual, recorrências ativas e parcelas futuras
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {([30, 60, 90] as const).map((days) => (
            <Button
              key={days}
              type="button"
              size="sm"
              variant={selectedHorizon === days ? 'default' : 'outline'}
              onClick={() => setSelectedHorizon(days)}
              className="h-8 px-3 text-xs"
            >
              {days}d
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {forecast.hasNegativeBalance && forecast.alerts.length > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Alerta de saldo negativo projetado</p>
              <p className="text-xs opacity-90">{forecast.alerts[0].message}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {horizonSummaries.map(({ label, summary }) => {
            const isPositive = summary.projectedBalance >= 0
            return (
              <div
                key={label}
                className="rounded-xl border border-border/70 bg-surface-subtle p-3.5"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Em {label}</span>
                  {summary.netChange >= 0 ? (
                    <TrendingUp className="size-3.5 text-income" />
                  ) : (
                    <TrendingDown className="size-3.5 text-expense" />
                  )}
                </div>
                <p
                  className={`mt-1 text-base font-bold tabular-nums ${
                    isPositive ? 'text-foreground' : 'text-destructive'
                  }`}
                >
                  {formatCurrency(summary.projectedBalance)}
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                  +{formatCompactCurrency(summary.totalIncome)} / -
                  {formatCompactCurrency(summary.totalExpenses)}
                </p>
              </div>
            )
          })}
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="cashFlowBalanceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                minTickGap={24}
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickFormatter={(value) => formatCompactCurrency(Number(value))}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), 'Saldo projetado']}
                labelFormatter={(label) => `Data: ${label}`}
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                  borderRadius: '12px',
                  boxShadow: 'var(--shadow-elevated)',
                  color: 'var(--foreground)',
                }}
              />
              <ReferenceLine y={0} stroke="var(--expense)" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="balance"
                name="Saldo projetado"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#cashFlowBalanceGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
