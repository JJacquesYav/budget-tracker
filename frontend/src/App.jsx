import { useState, useEffect, useCallback } from 'react'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import './App.css'

const API = 'http://localhost:5000/api'

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState({ total_income: 0, total_expenses: 0, balance: 0, byCategory: [], monthlyTrend: [] })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [txRes, sumRes] = await Promise.all([
        fetch(`${API}/transactions?month=${selectedMonth}`),
        fetch(`${API}/summary?month=${selectedMonth}`)
      ])
      const [txData, sumData] = await Promise.all([txRes.json(), sumRes.json()])
      setTransactions(txData)
      setSummary(sumData)
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => { fetchData() }, [fetchData])

  const addTransaction = async (data) => {
    const res = await fetch(`${API}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (res.ok) fetchData()
    return res.ok
  }

  const deleteTransaction = async (id) => {
    const res = await fetch(`${API}/transactions/${id}`, { method: 'DELETE' })
    if (res.ok) fetchData()
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">◈</span>
            <span className="logo-text">Fintrack</span>
          </div>
          <nav className="nav">
            {['dashboard', 'add', 'history'].map(tab => (
              <button
                key={tab}
                className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'dashboard' ? '⬡ Overview' : tab === 'add' ? '+ Add' : '≡ History'}
              </button>
            ))}
          </nav>
          <div className="month-picker">
            <input
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="month-input"
            />
          </div>
        </div>
      </header>

      <main className="main">
        {loading ? (
          <div className="loading">
            <div className="loading-spinner" />
            <span>Loading your finances...</span>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && <Dashboard summary={summary} transactions={transactions} />}
            {activeTab === 'add' && <TransactionForm onAdd={addTransaction} onSuccess={() => setActiveTab('history')} />}
            {activeTab === 'history' && <TransactionList transactions={transactions} onDelete={deleteTransaction} />}
          </>
        )}
      </main>
    </div>
  )
}
