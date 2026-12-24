/**
 * Simula a previsão de fluxo de caixa com base em receitas e despesas mensais
 * Em um caso real, isso seria buscado em uma API ou em dados históricos
 */

export interface CashFlowForecastData {
  month: string
  receitas: number
  despesas: number
  saldo: number
}

export const getCashFlowForecast = (): CashFlowForecastData[] => {
  // Dados simulados para demonstração
  return [
    { month: 'Janeiro', receitas: 8500, despesas: 6200, saldo: 2300 },
    { month: 'Fevereiro', receitas: 9200, despesas: 6800, saldo: 2400 },
    { month: 'Março', receitas: 7800, despesas: 7100, saldo: 700 },
    { month: 'Abril', receitas: 8800, despesas: 6500, saldo: 2300 },
    { month: 'Maio', receitas: 9500, despesas: 7200, saldo: 2300 },
    { month: 'Junho', receitas: 8200, despesas: 6900, saldo: 1300 },
  ]
}