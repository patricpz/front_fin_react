import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/services/api'
import {
  confirmTransaction,
  createBudget,
  createGoal,
  createGoalContribution,
  createTransaction,
  deleteBudget,
  deleteGoal,
  deleteTransaction,
  fetchBudgets,
  fetchBudgetProgress,
  fetchGoalProgress,
  fetchGoals,
  fetchInstallments,
  fetchTransactions,
  payInstallment,
  updateBudget,
  updateGoal,
  updateTransaction,
} from '@/services/financeApi'

vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  healthUrl: vi.fn(() => 'http://localhost:8000/health'),
}))

const mockedApi = vi.mocked(api, true)

describe('Fluxos Financeiros Críticos (financeApi)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Transações', () => {
    it('fetchTransactions lista e mapeia transações', async () => {
      mockedApi.get.mockResolvedValueOnce({
        data: [
          {
            id: 'tx-1',
            account_id: 'acc-1',
            category_id: 'cat-1',
            type: 'despesa',
            amount: '150.00',
            description: 'Supermercado',
            date: '2026-05-10',
            status: 'confirmada',
          },
        ],
      })

      const result = await fetchTransactions({ type: 'despesa' })
      expect(mockedApi.get).toHaveBeenCalledWith('/transactions', {
        params: expect.objectContaining({ tipo: 'despesa' }),
      })
      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id: 'tx-1',
        accountId: 'acc-1',
        categoryId: 'cat-1',
        type: 'despesa',
        amount: 150,
        description: 'Supermercado',
      })
    })

    it('createTransaction, updateTransaction, confirmTransaction e deleteTransaction', async () => {
      mockedApi.post.mockResolvedValueOnce({
        data: {
          id: 'tx-2',
          account_id: 'acc-1',
          category_id: 'cat-1',
          type: 'receita',
          amount: '2500.00',
          description: 'Salário',
          date: '2026-05-05',
          status: 'pendente',
        },
      })

      const created = await createTransaction({
        accountId: 'acc-1',
        categoryId: 'cat-1',
        type: 'receita',
        amount: '2500.00',
        description: 'Salário',
        date: '2026-05-05',
        status: 'pendente',
      })
      expect(mockedApi.post).toHaveBeenCalledWith(
        '/transactions',
        expect.objectContaining({
          conta_id: 'acc-1',
          categoria_id: 'cat-1',
          tipo: 'receita',
          valor: '2500.00',
        }),
        expect.any(Object),
      )
      expect(created.id).toBe('tx-2')

      mockedApi.patch.mockResolvedValueOnce({
        data: {
          id: 'tx-2',
          account_id: 'acc-1',
          category_id: 'cat-1',
          type: 'receita',
          amount: '2600.00',
          description: 'Salário Atualizado',
          date: '2026-05-05',
          status: 'pendente',
        },
      })
      const updated = await updateTransaction('tx-2', { description: 'Salário Atualizado', amount: '2600.00' })
      expect(mockedApi.patch).toHaveBeenCalledWith('/transactions/tx-2', expect.objectContaining({
        descricao: 'Salário Atualizado',
        valor: '2600.00',
      }))
      expect(updated.amount).toBe(2600)

      mockedApi.post.mockResolvedValueOnce({
        data: {
          id: 'tx-2',
          account_id: 'acc-1',
          category_id: 'cat-1',
          type: 'receita',
          amount: '2600.00',
          description: 'Salário Atualizado',
          date: '2026-05-05',
          status: 'confirmada',
        },
      })
      const confirmed = await confirmTransaction('tx-2')
      expect(mockedApi.post).toHaveBeenCalledWith('/transactions/tx-2/confirm')
      expect(confirmed.status).toBe('confirmada')

      mockedApi.delete.mockResolvedValueOnce({ data: undefined })
      await deleteTransaction('tx-2')
      expect(mockedApi.delete).toHaveBeenCalledWith('/transactions/tx-2')
    })
  })

  describe('Orçamentos (Budgets)', () => {
    it('CRUD completo e progresso de orçamento', async () => {
      mockedApi.get.mockResolvedValueOnce({
        data: [
          { id: 'b-1', category_id: 'cat-1', limit_amount: '1000.00', month: 5, year: 2026, alert_percentage: 80 },
        ],
      })
      const list = await fetchBudgets({ month: 5, year: 2026 })
      expect(list).toHaveLength(1)
      expect(list[0].limitAmount).toBe(1000)

      mockedApi.post.mockResolvedValueOnce({
        data: { id: 'b-2', category_id: 'cat-2', limit_amount: '500.00', month: 5, year: 2026, alert_percentage: 90 },
      })
      const created = await createBudget({
        categoryId: 'cat-2',
        limitAmount: '500.00',
        month: 5,
        year: 2026,
        alertPercentage: 90,
      })
      expect(created.id).toBe('b-2')

      mockedApi.patch.mockResolvedValueOnce({
        data: { id: 'b-2', categoria_id: 'cat-2', valor_limite: '650.00', mes: 5, ano: 2026, percentual_alerta: 85 },
      })
      const updated = await updateBudget('b-2', { limitAmount: '650.00', alertPercentage: 85 })
      expect(updated.limitAmount).toBe(650)

      mockedApi.get.mockResolvedValueOnce({
        data: { budget_id: 'b-2', spent: '325.00', limit: '650.00', percentage: 50 },
      })
      const progress = await fetchBudgetProgress('b-2')
      expect(progress.percentage).toBe(50)

      mockedApi.delete.mockResolvedValueOnce({ data: undefined })
      await deleteBudget('b-2')
      expect(mockedApi.delete).toHaveBeenCalledWith('/budgets/b-2')
    })
  })

  describe('Metas (Goals)', () => {
    it('CRUD completo, progresso e contribuição de meta', async () => {
      mockedApi.get.mockResolvedValueOnce({
        data: [
          { id: 'g-1', name: 'Reserva', target_amount: '10000.00', current_amount: '2000.00', status: 'ativa' },
        ],
      })
      const goals = await fetchGoals()
      expect(goals).toHaveLength(1)
      expect(goals[0].name).toBe('Reserva')

      mockedApi.post.mockResolvedValueOnce({
        data: { id: 'g-2', name: 'Viagem', target_amount: '5000.00', current_amount: '0.00', status: 'ativa' },
      })
      const created = await createGoal({ name: 'Viagem', targetAmount: '5000.00' })
      expect(created.id).toBe('g-2')

      mockedApi.patch.mockResolvedValueOnce({
        data: { id: 'g-2', nome: 'Viagem Europa', valor_alvo: '8000.00', valor_atual: '0.00', status: 'ativa' },
      })
      const updated = await updateGoal('g-2', { name: 'Viagem Europa', targetAmount: '8000.00' })
      expect(updated.targetAmount).toBe(8000)

      mockedApi.post.mockResolvedValueOnce({
        data: { id: 'gc-1', goal_id: 'g-2', amount: '1000.00', date: '2026-05-15' },
      })
      const contribution = await createGoalContribution('g-2', { amount: '1000.00', date: '2026-05-15' })
      expect(contribution.amount).toBe(1000)

      mockedApi.get.mockResolvedValueOnce({
        data: { goal_id: 'g-2', current_amount: '1000.00', target_amount: '8000.00', percentage: 12.5 },
      })
      const progress = await fetchGoalProgress('g-2')
      expect(progress).toBeDefined()

      mockedApi.delete.mockResolvedValueOnce({ data: undefined })
      await deleteGoal('g-2')
      expect(mockedApi.delete).toHaveBeenCalledWith('/goals/g-2')
    })
  })

  describe('Parcelamentos (Installments)', () => {
    it('fetchInstallments lista parcelamentos e payInstallment quita parcela', async () => {
      mockedApi.get.mockResolvedValueOnce({
        data: [
          {
            id: 'inst-1',
            expense_id: 'exp-1',
            installment_number: 1,
            total_installments: 3,
            amount: '300.00',
            due_date: '2026-06-10',
            status: 'pendente',
          },
        ],
      })

      const installments = await fetchInstallments()
      expect(mockedApi.get).toHaveBeenCalledWith('/expenses/installments')
      expect(installments).toHaveLength(1)
      expect(installments[0].id).toBe('inst-1')

      mockedApi.patch.mockResolvedValueOnce({
        data: {
          id: 'inst-1',
          expense_id: 'exp-1',
          installment_number: 1,
          total_installments: 3,
          amount: '300.00',
          due_date: '2026-06-10',
          status: 'paga',
        },
      })

      const paid = await payInstallment('inst-1')
      expect(mockedApi.patch).toHaveBeenCalledWith('/expenses/inst-1/installments/pay')
      expect(paid.id).toBe('inst-1')
    })
  })
})
