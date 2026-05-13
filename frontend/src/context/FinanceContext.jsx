import { createContext, useContext, useEffect, useState } from 'react'
import client from '../api/client'

const FinanceContext = createContext(null)

export function FinanceProvider({ children }) {
  const [expenses, setExpenses] = useState([])
  const [income, setIncome] = useState([])
  const [budgets, setBudgets] = useState([])
  const [summary, setSummary] = useState({ total_income: 0, total_expenses: 0, savings: 0 })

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

  useEffect(() => {
    refreshExpenses().catch(() => {})
    refreshIncome().catch(() => {})
    refreshBudgets().catch(() => {})
    refreshSummary().catch(() => {})
  }, [])

  return (
    <FinanceContext.Provider
      value={{
        expenses,
        income,
        budgets,
        summary,
        addExpense,
        addIncome,
        addBudget,
        deleteExpense,
        refreshExpenses,
        refreshIncome,
        refreshBudgets,
        refreshSummary,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export const useFinance = () => useContext(FinanceContext)
