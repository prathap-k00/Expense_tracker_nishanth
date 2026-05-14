import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileUp,
  Loader2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Upload,
  XCircle,
} from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import Button from '../components/ui/Button'
import GlassCard from '../components/ui/GlassCard'
import PageHeader from '../components/ui/PageHeader'
import { useFinance } from '../context/FinanceContext'
import { useUiStore } from '../store/uiStore'
import { commitBankImport, parseBankCsv } from '../utils/dataPortability'

const STEPS = ['Upload Statement', 'Preview & Categorise', 'Confirm Import']

export default function ImportBankPage() {
  const { refreshExpenses, refreshIncome, refreshBudgets, refreshSummary } = useFinance()
  const pushToast = useUiStore((s) => s.pushToast)

  const fileRef = useRef(null)
  const [step, setStep] = useState(0)
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [importing, setImporting] = useState(false)
  const [parseResult, setParseResult] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [importResult, setImportResult] = useState(null)
  const [error, setError] = useState('')

  // ── Upload handlers ────────────────────────────────────────────────
  const handleFile = useCallback(async (f) => {
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a CSV file.')
      return
    }
    setError('')
    setFile(f)
    setParsing(true)

    try {
      const result = await parseBankCsv(f)
      setParseResult(result)
      setTransactions(result.transactions || [])
      if (!result.transactions?.length) {
        setError(
          result.errors?.[0] ||
            'No transactions could be parsed from this file. Check column headers.'
        )
        setParsing(false)
        return
      }
      setStep(1)
    } catch (err) {
      console.error('Bank CSV parse error:', err?.response?.data || err)
      setError(err?.response?.data?.error || err?.message || 'Failed to parse bank statement.')
    } finally {
      setParsing(false)
    }
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragOver(false)
      handleFile(e.dataTransfer.files?.[0])
    },
    [handleFile]
  )

  // ── Transaction editing ────────────────────────────────────────────
  const updateTransaction = (index, field, value) => {
    setTransactions((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], [field]: value }
      return copy
    })
  }

  const removeTransaction = (index) => {
    setTransactions((prev) => prev.filter((_, i) => i !== index))
  }

  // ── Commit import ──────────────────────────────────────────────────
  const handleImport = async () => {
    setImporting(true)
    setError('')
    try {
      // Strip bulky 'original' field before sending
      const cleaned = transactions.map(({ original, ...rest }) => rest)
      const result = await commitBankImport(cleaned)
      setImportResult(result)
      setStep(2)
      await Promise.allSettled([
        refreshExpenses(),
        refreshIncome(),
        refreshBudgets(),
        refreshSummary(),
      ])
      pushToast({
        title: 'Bank statement imported',
        message: `${result.counts?.expense || 0} expenses, ${result.counts?.income || 0} income entries created.`,
      })
    } catch (err) {
      console.error('Bank import commit error:', err?.response?.data || err)
      setError(err?.response?.data?.error || err?.message || 'Import failed.')
    } finally {
      setImporting(false)
    }
  }

  // ── Reset ──────────────────────────────────────────────────────────
  const reset = () => {
    setStep(0)
    setFile(null)
    setParseResult(null)
    setTransactions([])
    setImportResult(null)
    setError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  // ── Computed stats ─────────────────────────────────────────────────
  const expenseCount = transactions.filter((t) => t.type === 'expense').length
  const incomeCount = transactions.filter((t) => t.type === 'income').length
  const expenseTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  const incomeTotal = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)

  const categories = parseResult?.available_categories || [
    'Food & Dining',
    'Shopping',
    'Transport',
    'Rent',
    'Subscriptions',
    'Utilities',
    'Healthcare',
    'Education',
    'EMI & Insurance',
    'Others',
    'Salary',
    'Freelance',
    'Investment',
  ]

  return (
    <div className="max-w-6xl space-y-8">
      <PageHeader
        title="Import bank statement"
        subtitle="Upload your bank CSV — we auto-detect columns, classify income & expenses, and sync everything."
      />

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                i < step
                  ? 'bg-emerald-500/80 text-white shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                  : i === step
                    ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-glow-sm'
                    : 'border border-white/[0.1] bg-white/[0.04] text-finance-muted'
              }`}
            >
              {i < step ? '✓' : i + 1}
            </div>
            <span
              className={`hidden text-sm font-medium sm:inline ${
                i === step ? 'text-white' : 'text-finance-muted'
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className="mx-1 h-px w-6 bg-white/[0.1] sm:w-12" />
            )}
          </div>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* ═══ STEP 0: Upload ═══ */}
      {step === 0 && (
        <GlassCard className="p-6 md:p-10">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            className={`group relative flex w-full flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-all duration-300 ${
              dragOver
                ? 'border-indigo-400 bg-indigo-500/10'
                : 'border-white/[0.12] bg-white/[0.02] hover:border-indigo-400/40 hover:bg-white/[0.04]'
            }`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            disabled={parsing}
          >
            {parsing ? (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-600/20">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-300" />
                </div>
                <div>
                  <p className="text-lg font-semibold">Analysing your statement…</p>
                  <p className="mt-1 text-sm text-finance-muted">
                    Detecting columns, classifying transactions
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-600/20 transition-transform duration-300 group-hover:scale-110">
                  <Upload className="h-8 w-8 text-indigo-300" />
                </div>
                <div>
                  <p className="text-lg font-semibold">
                    Drop your bank statement CSV here
                  </p>
                  <p className="mt-1 text-sm text-finance-muted">
                    or click to browse — supports SBI, HDFC, ICICI, Axis, and more
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 text-xs text-finance-muted">
                  <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1">
                    .csv
                  </span>
                  <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1">
                    Auto-detect columns
                  </span>
                  <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1">
                    Smart categorisation
                  </span>
                </div>
              </>
            )}
          </button>

          {file && !parsing && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm">
              <FileSpreadsheet className="h-5 w-5 text-indigo-300" />
              <span className="font-medium">{file.name}</span>
              <span className="text-finance-muted">
                ({(file.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          )}
        </GlassCard>
      )}

      {/* ═══ STEP 1: Preview & Categorise ═══ */}
      {step === 1 && parseResult && (
        <div className="space-y-6">
          {/* Column mapping info */}
          <GlassCard className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
                <Sparkles className="h-5 w-5 text-indigo-300" />
              </div>
              <div>
                <p className="text-sm font-semibold">Auto-detected columns</p>
                <p className="text-xs text-finance-muted">
                  We mapped your CSV headers automatically
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(parseResult.mapping).map(([key, value]) =>
                value ? (
                  <span
                    key={key}
                    className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200"
                  >
                    {key}: <span className="font-semibold text-white">{value}</span>
                  </span>
                ) : null
              )}
            </div>
            {parseResult.errors?.length > 0 && (
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                ⚠ {parseResult.errors.length} row(s) had issues and were skipped.
              </div>
            )}
          </GlassCard>

          {/* Summary bar */}
          <div className="grid gap-4 sm:grid-cols-4">
            <GlassCard className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                <FileUp className="h-5 w-5 text-blue-300" />
              </div>
              <div>
                <p className="text-xs text-finance-muted">Total rows</p>
                <p className="text-lg font-bold">{transactions.length}</p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                <TrendingDown className="h-5 w-5 text-rose-300" />
              </div>
              <div>
                <p className="text-xs text-finance-muted">Expenses</p>
                <p className="text-lg font-bold">
                  {expenseCount}{' '}
                  <span className="text-sm font-normal text-finance-muted">
                    (₹{expenseTotal.toLocaleString('en-IN')})
                  </span>
                </p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <TrendingUp className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <p className="text-xs text-finance-muted">Income</p>
                <p className="text-lg font-bold">
                  {incomeCount}{' '}
                  <span className="text-sm font-normal text-finance-muted">
                    (₹{incomeTotal.toLocaleString('en-IN')})
                  </span>
                </p>
              </div>
            </GlassCard>
            <GlassCard className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                <Sparkles className="h-5 w-5 text-violet-300" />
              </div>
              <div>
                <p className="text-xs text-finance-muted">Net flow</p>
                <p className={`text-lg font-bold ${incomeTotal - expenseTotal >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  ₹{Math.abs(incomeTotal - expenseTotal).toLocaleString('en-IN')}
                </p>
              </div>
            </GlassCard>
          </div>

          {/* Transaction table */}
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wide text-finance-muted">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((txn, i) => (
                    <tr
                      key={txn.row_index ?? i}
                      className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 text-finance-muted">{i + 1}</td>
                      <td className="whitespace-nowrap px-4 py-3">{txn.date}</td>
                      <td className="max-w-xs truncate px-4 py-3" title={txn.description}>
                        {txn.description || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-medium">
                        ₹{txn.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={txn.type}
                          onChange={(e) => updateTransaction(i, 'type', e.target.value)}
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                            txn.type === 'income'
                              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                              : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                          }`}
                        >
                          <option value="expense">Expense</option>
                          <option value="income">Income</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={txn.category}
                          onChange={(e) => updateTransaction(i, 'category', e.target.value)}
                          className="rounded-lg border border-white/[0.1] bg-white/[0.06] px-2 py-1 text-xs text-white"
                        >
                          {categories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => removeTransaction(i)}
                          className="rounded-lg p-1 text-finance-muted transition hover:bg-rose-500/20 hover:text-rose-300"
                          title="Remove"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={reset} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Start over
            </Button>
            <Button
              onClick={handleImport}
              disabled={importing || transactions.length === 0}
              className="gap-2"
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Importing…
                </>
              ) : (
                <>
                  <ArrowRight className="h-4 w-4" />
                  Import {transactions.length} transactions
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* ═══ STEP 2: Success ═══ */}
      {step === 2 && importResult && (
        <GlassCard className="mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 shadow-[0_0_40px_rgba(52,211,153,0.15)]">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold">Import successful!</h2>
          <p className="mt-2 text-sm text-finance-muted">
            Your bank statement has been processed and synced.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4">
              <TrendingDown className="mx-auto h-6 w-6 text-rose-300" />
              <p className="mt-2 text-2xl font-bold">{importResult.counts?.expense || 0}</p>
              <p className="text-xs text-finance-muted">Expenses added</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
              <TrendingUp className="mx-auto h-6 w-6 text-emerald-300" />
              <p className="mt-2 text-2xl font-bold">{importResult.counts?.income || 0}</p>
              <p className="text-xs text-finance-muted">Income added</p>
            </div>
          </div>

          {importResult.errors?.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 text-left">
              ⚠ {importResult.errors.length} row(s) had minor issues:
              <ul className="mt-1 list-disc pl-4">
                {importResult.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          <Button onClick={reset} className="mt-6 gap-2">
            <FileUp className="h-4 w-4" />
            Import another statement
          </Button>
        </GlassCard>
      )}
    </div>
  )
}
