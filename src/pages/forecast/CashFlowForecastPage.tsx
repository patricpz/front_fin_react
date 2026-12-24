import { CashFlowForecastBarChart, CashFlowForecastChart } from '@/components/charts/CashFlowForecastChart'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatBRL } from '@/lib/money'
import { cn } from '@/lib/utils'
import { getCashFlowForecast } from '@/utils/cashFlowForecast'

export function CashFlowForecastPage() {
  const data = getCashFlowForecast()

  const totalReceitas = data.reduce((sum, item) => sum + item.receitas, 0)
  const totalDespesas = data.reduce((sum, item) => sum + item.despesas, 0)
  const saldoProjetado = totalReceitas - totalDespesas
  const ultimoMes = data[data.length - 1]

  return (
    <div className="mx-auto w-full max-w-lg md:max-w-5xl">
      <Header
        title="Previsão de Fluxo de Caixa"
        subtitle="Receitas e despesas projetadas para os próximos meses"
      />

      <main className="space-y-4 px-4 py-4 md:space-y-6 md:px-0 md:py-0">
        {/* Cards de resumo */}
        <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Receitas projetadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums text-income">
                {formatBRL(totalReceitas)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Somatório das receitas previstas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Despesas projetadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums text-expense">
                {formatBRL(totalDespesas)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Somatório das despesas previstas</p>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 md:col-span-1">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Saldo projetado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={cn(
                  'text-2xl font-bold tabular-nums',
                  saldoProjetado >= 0 ? 'text-income' : 'text-expense',
                )}
              >
                {formatBRL(saldoProjetado)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Projeção acumulada do período
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Gráfico de área — Previsão de Fluxo de Caixa */}
        <section>
          <CashFlowForecastChart data={data} />
        </section>

        {/* Gráfico de barras — Receitas vs Despesas */}
        <section>
          <CashFlowForecastBarChart data={data} />
        </section>

        {/* Tabela detalhada */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detalhes da previsão</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted-foreground">
                    <tr className="border-b border-border/70">
                      <th className="pb-2.5 font-medium">Mês</th>
                      <th className="pb-2.5 text-right font-medium">Receitas</th>
                      <th className="pb-2.5 text-right font-medium">Despesas</th>
                      <th className="pb-2.5 text-right font-medium">Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((item) => (
                      <tr
                        key={item.month}
                        className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/40"
                      >
                        <td className="py-2.5 font-medium text-foreground">{item.month}</td>
                        <td className="py-2.5 text-right tabular-nums text-income">
                          {formatBRL(item.receitas)}
                        </td>
                        <td className="py-2.5 text-right tabular-nums text-expense">
                          {formatBRL(item.despesas)}
                        </td>
                        <td
                          className={cn(
                            'py-2.5 text-right font-semibold tabular-nums',
                            item.saldo >= 0 ? 'text-income' : 'text-expense',
                          )}
                        >
                          {formatBRL(item.saldo)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {ultimoMes && (
                <p className="mt-4 text-xs text-muted-foreground">
                  Projeção encerrada em {ultimoMes.month} com saldo de {formatBRL(ultimoMes.saldo)}.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
