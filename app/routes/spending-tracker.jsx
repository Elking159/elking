import {useState, useEffect, useCallback} from 'react';

export const meta = () => [{title: 'Spending Tracker'}];

const CATEGORIES = [
  {id: 'food', label: 'Food & Dining', color: '#f97316', icon: '🍔'},
  {id: 'transport', label: 'Transportation', color: '#3b82f6', icon: '🚗'},
  {id: 'shopping', label: 'Shopping', color: '#a855f7', icon: '🛍️'},
  {id: 'entertainment', label: 'Entertainment', color: '#ec4899', icon: '🎬'},
  {id: 'health', label: 'Health', color: '#22c55e', icon: '💊'},
  {id: 'housing', label: 'Housing', color: '#f59e0b', icon: '🏠'},
  {id: 'education', label: 'Education', color: '#06b6d4', icon: '📚'},
  {id: 'other', label: 'Other', color: '#6b7280', icon: '📌'},
];

const STORAGE_KEY = 'spending_tracker_entries';

function getCategoryMeta(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(amount);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const emptyForm = {description: '', amount: '', category: 'food', date: todayISO()};

export default function SpendingTracker() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filterCategory, setFilterCategory] = useState('all');
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setEntries(JSON.parse(saved));
    } catch {}
    setHydrated(true);
  }, []);

  const persist = useCallback((next) => {
    setEntries(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  function validate() {
    const e = {};
    if (!form.description.trim()) e.description = 'Description is required';
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) e.amount = 'Enter a valid positive amount';
    if (!form.date) e.date = 'Date is required';
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    if (editId !== null) {
      persist(entries.map((entry) =>
        entry.id === editId
          ? {...entry, ...form, amount: parseFloat(form.amount)}
          : entry,
      ));
      setEditId(null);
    } else {
      persist([
        ...entries,
        {
          id: Date.now().toString(),
          ...form,
          amount: parseFloat(form.amount),
        },
      ]);
    }
    setForm(emptyForm);
  }

  function handleEdit(entry) {
    setForm({
      description: entry.description,
      amount: String(entry.amount),
      category: entry.category,
      date: entry.date,
    });
    setEditId(entry.id);
    setErrors({});
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleDelete(id) {
    persist(entries.filter((e) => e.id !== id));
    if (editId === id) {
      setEditId(null);
      setForm(emptyForm);
    }
  }

  function handleCancelEdit() {
    setEditId(null);
    setForm(emptyForm);
    setErrors({});
  }

  const filtered = filterCategory === 'all'
    ? entries
    : entries.filter((e) => e.category === filterCategory);

  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  const total = filtered.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = CATEGORIES.map((cat) => ({
    ...cat,
    total: entries.filter((e) => e.category === cat.id).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total);

  const grandTotal = entries.reduce((s, e) => s + e.amount, 0);

  if (!hydrated) return null;

  return (
    <div className="st-page">
      <div className="st-header">
        <h1>Spending Tracker</h1>
        <p className="st-subtitle">Track every dollar across all your spending categories</p>
      </div>

      <div className="st-layout">
        {/* Left column */}
        <div className="st-left">
          {/* Add / Edit form */}
          <div className="st-card">
            <h2 className="st-card-title">{editId ? 'Edit Expense' : 'Add Expense'}</h2>
            <form onSubmit={handleSubmit} className="st-form" noValidate>
              <div className="st-field">
                <label htmlFor="st-desc">Description</label>
                <input
                  id="st-desc"
                  type="text"
                  placeholder="e.g. Grocery run, Netflix, Uber…"
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                />
                {errors.description && <span className="st-error">{errors.description}</span>}
              </div>

              <div className="st-row">
                <div className="st-field st-field--half">
                  <label htmlFor="st-amount">Amount ($)</label>
                  <input
                    id="st-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) => setForm({...form, amount: e.target.value})}
                  />
                  {errors.amount && <span className="st-error">{errors.amount}</span>}
                </div>

                <div className="st-field st-field--half">
                  <label htmlFor="st-date">Date</label>
                  <input
                    id="st-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({...form, date: e.target.value})}
                  />
                  {errors.date && <span className="st-error">{errors.date}</span>}
                </div>
              </div>

              <div className="st-field">
                <label>Category</label>
                <div className="st-category-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`st-cat-btn${form.category === cat.id ? ' st-cat-btn--active' : ''}`}
                      style={form.category === cat.id ? {'--cat-color': cat.color} : {}}
                      onClick={() => setForm({...form, category: cat.id})}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-form-actions">
                <button type="submit" className="st-btn st-btn--primary">
                  {editId ? 'Save Changes' : 'Add Expense'}
                </button>
                {editId && (
                  <button type="button" className="st-btn st-btn--ghost" onClick={handleCancelEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Category breakdown */}
          {byCategory.length > 0 && (
            <div className="st-card">
              <h2 className="st-card-title">Breakdown</h2>
              <div className="st-breakdown">
                {byCategory.map((cat) => (
                  <div key={cat.id} className="st-breakdown-row">
                    <span className="st-breakdown-icon">{cat.icon}</span>
                    <div className="st-breakdown-bar-wrap">
                      <div className="st-breakdown-label">
                        <span>{cat.label}</span>
                        <span>{formatCurrency(cat.total)}</span>
                      </div>
                      <div className="st-breakdown-track">
                        <div
                          className="st-breakdown-fill"
                          style={{
                            width: `${(cat.total / grandTotal) * 100}%`,
                            background: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="st-right">
          {/* Summary */}
          <div className="st-summary-row">
            <div className="st-stat">
              <span className="st-stat-label">Total Spent</span>
              <span className="st-stat-value">{formatCurrency(grandTotal)}</span>
            </div>
            <div className="st-stat">
              <span className="st-stat-label">Transactions</span>
              <span className="st-stat-value">{entries.length}</span>
            </div>
            <div className="st-stat">
              <span className="st-stat-label">Avg per Entry</span>
              <span className="st-stat-value">
                {entries.length ? formatCurrency(grandTotal / entries.length) : '$0.00'}
              </span>
            </div>
          </div>

          {/* Filter */}
          <div className="st-filter-row">
            <button
              className={`st-filter-btn${filterCategory === 'all' ? ' st-filter-btn--active' : ''}`}
              onClick={() => setFilterCategory('all')}
            >
              All ({entries.length})
            </button>
            {CATEGORIES.filter((c) => entries.some((e) => e.category === c.id)).map((cat) => (
              <button
                key={cat.id}
                className={`st-filter-btn${filterCategory === cat.id ? ' st-filter-btn--active' : ''}`}
                style={filterCategory === cat.id ? {'--cat-color': cat.color} : {}}
                onClick={() => setFilterCategory(cat.id)}
              >
                {cat.icon} {entries.filter((e) => e.category === cat.id).length}
              </button>
            ))}
          </div>

          {/* Entries */}
          {filterCategory !== 'all' && (
            <p className="st-filter-total">
              Showing <strong>{sorted.length}</strong> entries totalling{' '}
              <strong>{formatCurrency(total)}</strong>
            </p>
          )}

          {sorted.length === 0 ? (
            <div className="st-empty">
              <span>💸</span>
              <p>{entries.length === 0 ? 'No expenses yet. Add your first one!' : 'No expenses in this category.'}</p>
            </div>
          ) : (
            <ul className="st-list">
              {sorted.map((entry) => {
                const cat = getCategoryMeta(entry.category);
                return (
                  <li key={entry.id} className={`st-item${editId === entry.id ? ' st-item--editing' : ''}`}>
                    <span
                      className="st-item-icon"
                      style={{background: cat.color + '22', color: cat.color}}
                    >
                      {cat.icon}
                    </span>
                    <div className="st-item-body">
                      <span className="st-item-desc">{entry.description}</span>
                      <span className="st-item-meta">
                        {cat.label} &middot; {formatDate(entry.date)}
                      </span>
                    </div>
                    <span className="st-item-amount">{formatCurrency(entry.amount)}</span>
                    <div className="st-item-actions">
                      <button
                        className="st-icon-btn"
                        title="Edit"
                        onClick={() => handleEdit(entry)}
                        aria-label="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="st-icon-btn st-icon-btn--delete"
                        title="Delete"
                        onClick={() => handleDelete(entry.id)}
                        aria-label="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
