import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import './Dashboard.css'

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n)

const COLORS = ['#c9a84c', '#4caf82', '#e05c6a', '#7c6af7', '#4bb8d4', '#e0934c', '#a84caf', '#4c7caf']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard({ summary, transactions }) {
  const { total_income, total_expenses, balance, byCategory, monthlyTrend } = summary

  const expensesByCategory = byCategory
    .filter(c => c.type === 'expense')
    .map((c, i) => ({ name: c.category, value: c.total, color: COLORS[i % COLORS.length] }))

  const recentTransactions = transactions.slice(0, 5)

  return (
    <div className="dashboard">
      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card balance">
          <div className="summary-label">Net Balance</div>
          <div className={`summary-amount ${balance >= 0 ? 'pos' : 'neg'}`}>
            {fmt(balance)}
          </div>
          <div className="summary-sub">This period</div>
        </div>
        <div className="summary-card income">
          <div className="summary-label">Total Income</div>
          <div className="summary-amount pos">{fmt(total_income)}</div>
          <div className="summary-sub">{transactions.filter(t => t.type === 'income').length} transactions</div>
        </div>
        <div className="summary-card expense">
          <div className="summary-label">Total Expenses</div>
          <div className="summary-amount neg">{fmt(total_expenses)}</div>
          <div className="summary-sub">{transactions.filter(t => t.type === 'expense').length} transactions</div>
        </div>
        <div className="summary-card savings">
          <div className="summary-label">Savings Rate</div>
          <div className="summary-amount gold">
            {total_income > 0 ? Math.round((balance / total_income) * 100) : 0}%
          </div>
          <div className="summary-sub">of income saved</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Monthly Trend */}
        <div className="card chart-card">
          <h3 className="chart-title">Monthly Trend</h3>
          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyTrend} barGap={4}>
                <XAxis dataKey="month" tick={{ fill: '#8b8fa8', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b8fa8', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="income" fill="#4caf82" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expenses" fill="#e05c6a" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">No trend data yet</div>
          )}
        </div>

        {/* Expenses by Category */}
        <div className="card chart-card">
          <h3 className="chart-title">Expenses by Category</h3>
          {expensesByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={expensesByCategory} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value">
                  {expensesByCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d3e', borderRadius: 8, fontFamily: 'DM Sans' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans', color: '#8b8fa8' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">No expense data yet</div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3 className="chart-title">Recent Transactions</h3>
        {recentTransactions.length === 0 ? (
          <div className="empty-state">No transactions this period. Add one to get started.</div>
        ) : (
          <div className="recent-list">
            {recentTransactions.map(tx => (
              <div key={tx.id} className="recent-item">
                <div className={`tx-dot ${tx.type}`} />
                <div className="tx-info">
                  <span className="tx-desc">{tx.description}</span>
                  <span className="tx-cat">{tx.category}</span>
                </div>
                <span className="tx-date">{tx.date}</span>
                <span className={`tx-amount ${tx.type === 'income' ? 'pos' : 'neg'}`}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
