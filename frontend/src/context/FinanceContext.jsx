import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import client from '../api/client'
import { useAuth } from './AuthContext'

const FinanceContext = createContext(null)
const emptySummary = { total_income: 0, total_expenses: 0, savings: 0 }

export function FinanceProvider({ children }) {
  const { user } = useAuth()
  const [expenses, setExpenses] = useState([])
  const [income, setIncome] = useState([])
  const [budgets, setBudgets] = useState([])
  const [summary, setSummary] = useState(emptySummary)

  const clearFinanceData = () => {
    setExpenses([])
    setIncome([])
    setBudgets([])
    setSummary(emptySummary)
  }

  const refreshExpenses = async () => {
    const { data } = await client.get('/expenses')
    setExpenses(data)
  }

  const refreshSummary = async () => {
    const { data } = await client.get('/analytics/summary')
    setSummary(data)
  }

  const refreshIncome = async () => {
    const { data } = await client.get('/income')
    setIncome(data)
  }

  const refreshBudgets = async () => {
    const { data } = await client.get('/budgets')
    setBudgets(data)
  }

  const addExpense = async (payload) => {
    await client.post('/expenses', payload)
    await refreshExpenses()
    await refreshSummary()
  }

  const updateExpense = async (id, payload) => {
    await client.put(`/expenses/${id}`, payload)
    await refreshExpenses()
    await refreshSummary()
  }

  const addIncome = async (payload) => {
    await client.post('/income', payload)
    await refreshIncome()
    await refreshSummary()
  }

  const addBudget = async (payload) => {
    await client.post('/budgets', payload)
    await refreshBudgets()
  }

  const deleteExpense = async (id) => {
    await client.delete(`/expenses/${id}`)
    await refreshExpenses()
    await refreshSummary()
  }

  useLayoutEffect(() => {
    clearFinanceData()
  }, [user?.id])

  useEffect(() => {
    if (!user) return

    let cancelled = false
    const loadFinanceData = async () => {
      const [expensesResult, incomeResult, budgetsResult, summaryResult] = await Promise.allSettled([
        client.get('/expenses'),
        client.get('/income'),
        client.get('/budgets'),
        client.get('/analytics/summary'),
      ])
      if (cancelled) return
      setExpenses(expensesResult.status === 'fulfilled' ? expensesResult.value.data : [])
      setIncome(incomeResult.status === 'fulfilled' ? incomeResult.value.data : [])
      setBudgets(budgetsResult.status === 'fulfilled' ? budgetsResult.value.data : [])
      setSummary(summaryResult.status === 'fulfilled' ? summaryResult.value.data : emptySummary)
    }

    loadFinanceData()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  return (
    <FinanceContext.Provider
      value={{
        expenses,
        income,
        budgets,
        summary,
        addExpense,
        updateExpense,
        addIncome,
        addBudget,
        deleteExpense,
        refreshExpenses,
        refreshIncome,
        refreshBudgets,
        refreshSummary,
        clearFinanceData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export const useFinance = () => useContext(FinanceContext)
