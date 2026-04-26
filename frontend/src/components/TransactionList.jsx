import { useState } from 'react'
import './TransactionList.css'

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

export default function TransactionList({ transactions, onDelete }) {
  const [filter, setFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter)

  const handleDelete = async (id) => {
    await onDelete(id)
    setConfirmDelete(null)
  }

  return (
    <div className="list-wrapper">
      <div className="list-header">
        <h2 className="section-title" style={{ margin: 0 }}>Transaction History</h2>
        <div className="filter-tabs">
          {['all', 'income', 'expense'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active ' + f : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'income' ? '+ Income' : '− Expenses'}
            </button>
          ))}
        </div>
      </div>

      <div className="list-count">
        {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-card">
          <div className="empty-icon">◈</div>
          <p>No {filter === 'all' ? '' : filter} transactions this period.</p>
        </div>
      ) : (
        <div className="tx-list">
          {filtered.map(tx => (
            <div key={tx.id} className={`tx-row card ${tx.type}`}>
              <div className={`tx-type-badge ${tx.type}`}>
                {tx.type === 'income' ? '+' : '−'}
              </div>
              <div className="tx-main">
                <div className="tx-top">
                  <span className="tx-description">{tx.description}</span>
                  <span className={`tx-total ${tx.type === 'income' ? 'pos' : 'neg'}`}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
                <div className="tx-meta">
                  <span className="tx-category-tag">{tx.category}</span>
                  <span className="tx-date-text">{new Date(tx.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
              </div>
              <div className="tx-actions">
                {confirmDelete === tx.id ? (
                  <div className="confirm-delete">
                    <span>Delete?</span>
                    <button className="confirm-yes" onClick={() => handleDelete(tx.id)}>Yes</button>
                    <button className="confirm-no" onClick={() => setConfirmDelete(null)}>No</button>
                  </div>
                ) : (
                  <button className="delete-btn" onClick={() => setConfirmDelete(tx.id)} title="Delete">×</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
