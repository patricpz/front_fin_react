import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

import type { Account, Installment, Recurrence, RecurrenceFrequency } from '@/types'

export interface CashFlowEvent {
  id: string
  description: string
  amount: number
  type: 'receita' | 'despesa'
  source: 'recorrencia' | 'parcela'
  date: string
}

export interface CashFlowForecastPoint {
  date: string
  label: string
  balance: number
  income: number
  expenses: number
  events: CashFlowEvent[]
}

export interface CashFlowHorizonSummary {
  days: number
  targetDate: string
  projectedBalance: number
  totalIncome: number
  totalExpenses: number
  netChange: number
}

export interface CashFlowAlert {
  type: 'negative_balance'
  severity: 'warning' | 'critical'
  date: string
  projectedBalance: number
  message: string
}

export interface CashFlowForecastInput {
  accounts: Account[]
  recurrences: Recurrence[]
  installments: Installment[]
  horizonDays?: number
  referenceDate?: Date
}

export interface CashFlowForecastResult {
  initialBalance: number
  points: CashFlowForecastPoint[]
  horizons: {
    days30: CashFlowHorizonSummary
    days60: CashFlowHorizonSummary
    days90: CashFlowHorizonSummary
  }
  alerts: CashFlowAlert[]
  hasNegativeBalance: boolean
  lowestBalance: {
    date: string
    balance: number
  }
}

function advanceByFrequency(date: Date, frequency: RecurrenceFrequency): Date {
  switch (frequency) {
    case 'diaria':
      return addDays(date, 1)
    case 'semanal':
      return addWeeks(date, 1)
    case 'mensal':
      return addMonths(date, 1)
    case 'anual':
      return addYears(date, 1)
  }
}

function expandRecurrenceEvents(
  recurrence: Recurrence,
  startDay: Date,
  endHorizon: Date,
): CashFlowEvent[] {
  if (!recurrence.active || recurrence.type === 'transferencia' || recurrence.amount <= 0) {
    return []
  }

  const events: CashFlowEvent[] = []
  const recStart = startOfDay(parseISO(recurrence.startDate))
  const recEnd = recurrence.endDate ? startOfDay(parseISO(recurrence.endDate)) : null
  const effectiveEnd = recEnd && isBefore(recEnd, endHorizon) ? recEnd : endHorizon

  let cursor = recurrence.nextExecution
    ? startOfDay(parseISO(recurrence.nextExecution))
    : recStart

  if (isBefore(cursor, recStart)) {
    cursor = recStart
  }

  // Advance cursor until it reaches at least startDay
  let safetyCounter = 0
  while (isBefore(cursor, startDay) && safetyCounter < 2000) {
    cursor = advanceByFrequency(cursor, recurrence.frequency)
    safetyCounter += 1
  }

  while (!isAfter(cursor, effectiveEnd) && safetyCounter < 2000) {
    const dateKey = format(cursor, 'yyyy-MM-dd')
    events.push({
      id: `rec-${recurrence.id}-${dateKey}`,
      description: recurrence.description,
      amount: recurrence.amount,
      type: recurrence.type,
      source: 'recorrencia',
      date: dateKey,
    })
    cursor = advanceByFrequency(cursor, recurrence.frequency)
    safetyCounter += 1
  }

  return events
}

function expandInstallmentEvents(
  installment: Installment,
  startDay: Date,
  endHorizon: Date,
): CashFlowEvent[] {
  if (
    installment.is_completed ||
    installment.remaining_installments <= 0 ||
    !installment.next_due_date
  ) {
    return []
  }

  const amount = Number(installment.installment_amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    return []
  }

  const events: CashFlowEvent[] = []
  const firstDue = startOfDay(parseISO(installment.next_due_date))

  for (let i = 0; i < installment.remaining_installments; i += 1) {
    const dueDate = addMonths(firstDue, i)
    if (isAfter(dueDate, endHorizon)) {
      break
    }
    if (!isBefore(dueDate, startDay)) {
      const dateKey = format(dueDate, 'yyyy-MM-dd')
      const parcelaNum = installment.paid_installments + i + 1
      events.push({
        id: `inst-${installment.id}-${parcelaNum}`,
        description: `${installment.description} (${parcelaNum}/${installment.installment_count})`,
        amount,
        type: 'despesa',
        source: 'parcela',
        date: dateKey,
      })
    }
  }

  return events
}

function buildHorizonSummary(
  points: CashFlowForecastPoint[],
  initialBalance: number,
  days: number,
): CashFlowHorizonSummary {
  const index = Math.min(days, points.length - 1)
  const slice = points.slice(0, index + 1)
  const targetPoint = points[index]
  const totalIncome = slice.reduce((sum, p) => sum + p.income, 0)
  const totalExpenses = slice.reduce((sum, p) => sum + p.expenses, 0)

  return {
    days,
    targetDate: targetPoint.date,
    projectedBalance: targetPoint.balance,
    totalIncome,
    totalExpenses,
    netChange: targetPoint.balance - initialBalance,
  }
}

export function calculateCashFlowForecast({
  accounts,
  recurrences,
  installments,
  horizonDays = 90,
  referenceDate = new Date(),
}: CashFlowForecastInput): CashFlowForecastResult {
  const startDay = startOfDay(referenceDate)
  const safeHorizon = Math.max(1, horizonDays)
  const endHorizon = addDays(startDay, safeHorizon)

  const initialBalance = accounts
    .filter((account) => account.active)
    .reduce((sum, account) => sum + account.balance, 0)

  const allEvents: CashFlowEvent[] = [
    ...recurrences.flatMap((rec) => expandRecurrenceEvents(rec, startDay, endHorizon)),
    ...installments.flatMap((inst) => expandInstallmentEvents(inst, startDay, endHorizon)),
  ]

  const eventsByDate = new Map<string, CashFlowEvent[]>()
  for (const event of allEvents) {
    const existing = eventsByDate.get(event.date) ?? []
    existing.push(event)
    eventsByDate.set(event.date, existing)
  }

  const points: CashFlowForecastPoint[] = []
  let runningBalance = initialBalance
  let lowestBalance = {
    date: format(startDay, 'yyyy-MM-dd'),
    balance: initialBalance,
  }
  let firstNegativePoint: CashFlowForecastPoint | null = null

  for (let dayOffset = 0; dayOffset <= safeHorizon; dayOffset += 1) {
    const currentDate = addDays(startDay, dayOffset)
    const dateKey = format(currentDate, 'yyyy-MM-dd')
    const dayEvents = eventsByDate.get(dateKey) ?? []

    const income = dayEvents
      .filter((e) => e.type === 'receita')
      .reduce((sum, e) => sum + e.amount, 0)
    const expenses = dayEvents
      .filter((e) => e.type === 'despesa')
      .reduce((sum, e) => sum + e.amount, 0)

    runningBalance = Number((runningBalance + income - expenses).toFixed(2))

    const point: CashFlowForecastPoint = {
      date: dateKey,
      label: format(currentDate, 'dd/MM', { locale: ptBR }),
      balance: runningBalance,
      income,
      expenses,
      events: dayEvents,
    }

    points.push(point)

    if (runningBalance < lowestBalance.balance) {
      lowestBalance = { date: dateKey, balance: runningBalance }
    }

    if (runningBalance < 0 && !firstNegativePoint) {
      firstNegativePoint = point
    }
  }

  const alerts: CashFlowAlert[] = []
  if (firstNegativePoint) {
    alerts.push({
      type: 'negative_balance',
      severity: lowestBalance.balance < -500 ? 'critical' : 'warning',
      date: firstNegativePoint.date,
      projectedBalance: lowestBalance.balance,
      message: `Saldo projetado negativo a partir de ${firstNegativePoint.label} (menor saldo: R$ ${lowestBalance.balance.toFixed(2).replace('.', ',')}).`,
    })
  }

  return {
    initialBalance,
    points,
    horizons: {
      days30: buildHorizonSummary(points, initialBalance, 30),
      days60: buildHorizonSummary(points, initialBalance, 60),
      days90: buildHorizonSummary(points, initialBalance, 90),
    },
    alerts,
    hasNegativeBalance: firstNegativePoint !== null,
    lowestBalance,
  }
}
