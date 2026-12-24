import { describe, expect, it } from 'vitest'

import { calculateCashFlowForecast } from '@/utils/cashFlowForecast'
import type { Account, Installment, Recurrence } from '@/types'

const baseAccount: Account = {
  id: 'acc-1',
  userId: 'user-1',
  name: 'Conta Corrente',
  type: 'corrente',
  initialBalance: 1000,
  currency: 'BRL',
  active: true,
  balance: 1000,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

describe('calculateCashFlowForecast', () => {
  it('projeta saldo positivo com receitas recorrentes em 30, 60 e 90 dias', () => {
    const referenceDate = new Date('2026-01-01T12:00:00Z')
    const recurrences: Recurrence[] = [
      {
        id: 'rec-salary',
        userId: 'user-1',
        accountId: 'acc-1',
        categoryId: 'cat-1',
        type: 'receita',
        amount: 3000,
        frequency: 'mensal',
        dayOfMonth: 5,
        dayOfWeek: null,
        startDate: '2026-01-05',
        endDate: null,
        description: 'Salário',
        nextExecution: '2026-01-05',
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ]

    const result = calculateCashFlowForecast({
      accounts: [baseAccount],
      recurrences,
      installments: [],
      horizonDays: 90,
      referenceDate,
    })

    expect(result.initialBalance).toBe(1000)
    expect(result.hasNegativeBalance).toBe(false)
    expect(result.alerts).toHaveLength(0)
    expect(result.horizons.days30.projectedBalance).toBe(4000)
    expect(result.horizons.days60.projectedBalance).toBe(7000)
    expect(result.horizons.days90.projectedBalance).toBe(10000)
  })

  it('gera alerta quando o saldo projetado fica negativo', () => {
    const referenceDate = new Date('2026-01-01T12:00:00Z')
    const recurrences: Recurrence[] = [
      {
        id: 'rec-rent',
        userId: 'user-1',
        accountId: 'acc-1',
        categoryId: 'cat-2',
        type: 'despesa',
        amount: 1800,
        frequency: 'mensal',
        dayOfMonth: 10,
        dayOfWeek: null,
        startDate: '2026-01-10',
        endDate: null,
        description: 'Aluguel',
        nextExecution: '2026-01-10',
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ]

    const result = calculateCashFlowForecast({
      accounts: [{ ...baseAccount, balance: 500 }],
      recurrences,
      installments: [],
      horizonDays: 90,
      referenceDate,
    })

    expect(result.hasNegativeBalance).toBe(true)
    expect(result.alerts).toHaveLength(1)
    expect(result.alerts[0].type).toBe('negative_balance')
    expect(result.alerts[0].severity).toBe('critical')
    expect(result.alerts[0].date).toBe('2026-01-10')
    expect(result.lowestBalance.balance).toBeLessThan(0)
  })

  it('ignora recorrências inativas, transferências e respeita endDate', () => {
    const referenceDate = new Date('2026-01-01T12:00:00Z')
    const recurrences: Recurrence[] = [
      {
        id: 'rec-inactive',
        userId: 'user-1',
        accountId: 'acc-1',
        categoryId: 'cat-2',
        type: 'despesa',
        amount: 999,
        frequency: 'mensal',
        dayOfMonth: 5,
        dayOfWeek: null,
        startDate: '2026-01-05',
        endDate: null,
        description: 'Inativa',
        nextExecution: '2026-01-05',
        active: false,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'rec-transfer',
        userId: 'user-1',
        accountId: 'acc-1',
        categoryId: 'cat-3',
        type: 'transferencia',
        amount: 500,
        frequency: 'mensal',
        dayOfMonth: 5,
        dayOfWeek: null,
        startDate: '2026-01-05',
        endDate: null,
        description: 'Transferência poupança',
        nextExecution: '2026-01-05',
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'rec-limited',
        userId: 'user-1',
        accountId: 'acc-1',
        categoryId: 'cat-2',
        type: 'despesa',
        amount: 200,
        frequency: 'mensal',
        dayOfMonth: 15,
        dayOfWeek: null,
        startDate: '2026-01-15',
        endDate: '2026-02-01',
        description: 'Assinatura temporária',
        nextExecution: '2026-01-15',
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ]

    const result = calculateCashFlowForecast({
      accounts: [baseAccount],
      recurrences,
      installments: [],
      horizonDays: 90,
      referenceDate,
    })

    expect(result.horizons.days90.totalExpenses).toBe(200)
    expect(result.horizons.days90.projectedBalance).toBe(800)
  })

  it('inclui parcelas futuras em aberto e ignora parcelamentos concluídos', () => {
    const referenceDate = new Date('2026-01-01T12:00:00Z')
    const installments: Installment[] = [
      {
        id: 'inst-1',
        description: 'Notebook',
        category: 'Eletrônicos',
        total_amount: 1200,
        installment_count: 4,
        installment_amount: 300,
        paid_installments: 1,
        remaining_installments: 3,
        progress_percent: 25,
        paid_amount: 300,
        remaining_amount: 900,
        next_due_date: '2026-01-20',
        is_completed: false,
      },
      {
        id: 'inst-2',
        description: 'Fone',
        category: 'Eletrônicos',
        total_amount: 200,
        installment_count: 2,
        installment_amount: 100,
        paid_installments: 2,
        remaining_installments: 0,
        progress_percent: 100,
        paid_amount: 200,
        remaining_amount: 0,
        next_due_date: null,
        is_completed: true,
      },
    ]

    const result = calculateCashFlowForecast({
      accounts: [baseAccount],
      recurrences: [],
      installments,
      horizonDays: 90,
      referenceDate,
    })

    expect(result.horizons.days30.totalExpenses).toBe(300)
    expect(result.horizons.days60.totalExpenses).toBe(600)
    expect(result.horizons.days90.totalExpenses).toBe(900)
    expect(result.horizons.days90.projectedBalance).toBe(100)
  })
})
