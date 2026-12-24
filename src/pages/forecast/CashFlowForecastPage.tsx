import { useMemo } from 'react'

import { CashFlowForecastChart } from '@/components/charts/CashFlowForecastChart'
import { Header } from '@/components/layout/Header'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAccounts } from '@/hooks/useAccounts'
import { useInstallments } from '@/hooks/useInstallments'
import { useRecurrences } from '@/hooks/useRecurrences'
import { cn } from '@/lib/utils'
import { calculateCashFlowForecast } from '@/utils/cashFlowForecast'
import { formatCurrency } from '@/utils/formatCurrency'

export function CashFlowForecastPage() {
  const { data: accounts = [] } = useAccounts()
  const { data: recurrences = [] } = useRecurrences()
  const { data: installments = [] } = useInstallments()

  const forecast = useMemo(
    () =>
      calculateCashFlowForecast({
        accounts,
        recurrences,
        installments,
        horizonDays: 90,
      }),
    [accounts, recurrences, installments],
  )

  const summary90 = forecast.horizons.days90
  const eventDays = useMemo(
    () => forecast.points.filter((point) => point.events.length > 0),
    [forecast.points],
  )

  return (
    <div className="mx-auto w-full max-w-lg md:max-w-5xl">
      <Header
        title="Previsão de Fluxo de Caixa"
        subtitle="Projeção baseada no saldo atual, recorrências e parcelas futuras"
      />

      <main className="space-y-4 px-4 py-4 md:space-y-6 md:px-0 md:py-0">
        {/* Cards de resumo */}
        <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Receitas projetadas (90d)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums text-income">
                {formatCurrency(summary90.totalIncome)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Somatório das receitas previstas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Despesas projetadas (90d)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums text-expense">
                {formatCurrency(summary90.totalExpenses)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Somatório das despesas previstas
              </p>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 md:col-span-1">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Saldo projetado (90d)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={cn(
                  'text-2xl font-bold tabular-nums',
                  summary90.projectedBalance >= 0 ? 'text-income' : 'text-expense',
                )}
              >
                {formatCurrency(summary90.projectedBalance)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Saldo inicial: {formatCurrency(forecast.initialBalance)}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Gráfico interativo de previsão */}
        <section>
          <CashFlowForecastChart forecast={forecast} />
        </section>

        {/* Tabela de eventos futuros previstos */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Movimentações previstas (próximos 90 dias)</CardTitle>
            </CardHeader>
            <CardContent>
              {eventDays.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nenhuma recorrência ou parcela futura encontrada para os próximos 90 dias.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-muted-foreground">
                      <tr className="border-b border-border/70">
                        <th className="pb-2.5 font-medium">Data</th>
                        <th className="pb-2.5 font-medium">Eventos</th>
                        <th className="pb-2.5 text-right font-medium">Entradas</th>
                        <th className="pb-2.5 text-right font-medium">Saídas</th>
                        <th className="pb-2.5 text-right font-medium">Saldo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {eventDays.map((item) => (
                        <tr
                          key={item.date}
                          className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/40"
                        >
                          <td className="py-2.5 font-medium text-foreground">{item.label}</td>
                          <td className="py-2.5">
                            <div className="flex flex-wrap gap-1.5">
                              {item.events.map((ev) => (
                                <Badge
                                  key={ev.id}
                                  variant={ev.type === 'receita' ? 'success' : 'danger'}
                                >
                                  {ev.description}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-income">
                            {item.income > 0 ? `+${formatCurrency(item.income)}` : '—'}
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-expense">
                            {item.expenses > 0 ? `-${formatCurrency(item.expenses)}` : '—'}
                          </td>
                          <td
                            className={cn(
                              'py-2.5 text-right font-semibold tabular-nums',
                              item.balance >= 0 ? 'text-income' : 'text-expense',
                            )}
                          >
                            {formatCurrency(item.balance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
