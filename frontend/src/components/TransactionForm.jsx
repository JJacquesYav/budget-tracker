import { useState, useEffect } from 'react'
import './TransactionForm.css'

const INCOME_CATS = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income']
const EXPENSE_CATS = ['Food', 'Transport', 'Housing', 'Entertainment', 'Healthcare', 'Shopping', 'Education', 'Utilities', 'Other']

export default function TransactionForm({ onAdd, onSuccess }) {
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().slice(0, 10)
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const categories = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS

  useEffect(() => {
    setForm(f => ({ ...f, category: '' }))
  }, [form.type])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) {
      setError('Please enter a valid amount greater than 0')
      return
    }
    if (!form.category) { setError('Please select a category'); return }
    if (!form.description.trim()) { setError('Please add a description'); return }

    setLoading(true)
    const ok = await onAdd({ ...form, amount: parseFloat(form.amount) })
    setLoading(false)

    if (ok) {
      setSuccess(true)
      setForm({ type: 'expense', amount: '', category: '', description: '', date: new Date().toISOString().slice(0, 10) })
      setTimeout(() => { setSuccess(false); onSuccess() }, 1200)
    } else {
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="form-wrapper">
      <div className="form-container card">
        <h2 className="section-title">Add Transaction</h2>

        {success && (
          <div className="form-success">
            <span>✓</span> Transaction added successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="tx-form">
          {/* Type Toggle */}
          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={`type-btn expense-btn ${form.type === 'expense' ? 'active' : ''}`}
                onClick={() => setForm(f => ({ ...f, type: 'expense' }))}
              >
                − Expense
              </button>
              <button
                type="button"
                className={`type-btn income-btn ${form.type === 'income' ? 'active' : ''}`}
                onClick={() => setForm(f => ({ ...f, type: 'income' }))}
              >
                + Income
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label">Amount</label>
            <div className="amount-input-wrap">
              <span className="currency-symbol">$</span>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="form-input amount-input"
              />
            </div>
          </div>

          <div className="form-row">
            {/* Category */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="form-input">
                <option value="">Select category...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Date */}
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What was this for?"
              className="form-input"
              maxLength={100}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" disabled={loading} className={`submit-btn ${form.type}`}>
            {loading ? 'Adding...' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </form>
      </div>
    </div>
  )
}
