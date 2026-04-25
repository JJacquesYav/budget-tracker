const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/* -------------------- GET transactions -------------------- */
app.get('/api/transactions', (req, res) => {
  try {
    const { type, category, month } = req.query;

    let query = `SELECT * FROM transactions WHERE 1=1`;
    const params = [];

    if (type) {
      query += ` AND type = ?`;
      params.push(type);
    }

    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    if (month) {
      query += ` AND date LIKE ?`;
      params.push(`${month}%`);
    }

    query += ` ORDER BY date DESC`;

    const stmt = db.prepare(query);
    const transactions = stmt.all(...params);

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* -------------------- POST transaction -------------------- */
app.post('/api/transactions', (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    if (!type || !amount || !category || !description || !date) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const stmt = db.prepare(`
      INSERT INTO transactions (type, amount, category, description, date)
      VALUES (?, ?, ?, ?, ?)
    `);

    const info = stmt.run(type, amount, category, description, date);

    res.status(201).json({
      id: info.lastInsertRowid,
      type,
      amount,
      category,
      description,
      date
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* -------------------- DELETE transaction -------------------- */
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const stmt = db.prepare(`DELETE FROM transactions WHERE id = ?`);
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* -------------------- SUMMARY -------------------- */
app.get('/api/summary', (req, res) => {
  try {
    const { month } = req.query;

    let baseQuery = `SELECT * FROM transactions WHERE 1=1`;
    const params = [];

    if (month) {
      baseQuery += ` AND date LIKE ?`;
      params.push(`${month}%`);
    }

    const transactions = db.prepare(baseQuery).all(...params);

    let total_income = 0;
    let total_expenses = 0;

    const byCategory = {};
    const monthlyMap = {};

    for (const t of transactions) {
      if (t.type === 'income') total_income += t.amount;
      else total_expenses += t.amount;

      const key = `${t.category}-${t.type}`;
      if (!byCategory[key]) {
        byCategory[key] = { category: t.category, type: t.type, total: 0 };
      }
      byCategory[key].total += t.amount;

      const m = t.date.slice(0, 7);
      if (!monthlyMap[m]) {
        monthlyMap[m] = { month: m, income: 0, expenses: 0 };
      }

      if (t.type === 'income') monthlyMap[m].income += t.amount;
      else monthlyMap[m].expenses += t.amount;
    }

    res.json({
      total_income,
      total_expenses,
      balance: total_income - total_expenses,
      byCategory: Object.values(byCategory),
      monthlyTrend: Object.values(monthlyMap)
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* -------------------- CATEGORIES -------------------- */
app.get('/api/categories', (req, res) => {
  res.json({
    income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'],
    expense: ['Food', 'Transport', 'Housing', 'Entertainment', 'Healthcare', 'Shopping', 'Education', 'Utilities', 'Other']
  });
});

app.listen(PORT, () => {
  console.log(`Budget Tracker API running on port ${PORT}`);
});