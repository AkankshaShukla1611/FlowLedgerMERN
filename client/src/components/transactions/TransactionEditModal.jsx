import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { modalBackdrop, modalContent } from '../../utils/motion';
import { TRANSACTION_CATEGORIES } from '../../constants/categories';
import Spinner from '../Spinner';

function TransactionEditModal({ transaction, categories, onClose, onSave }) {
  const cats = categories || TRANSACTION_CATEGORIES;
  const [form, setForm] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (transaction) {
      setForm({
        title: transaction.title,
        amount: String(transaction.amount),
        type: transaction.type,
        category: transaction.category,
        date: new Date(transaction.date).toISOString().slice(0, 10),
        notes: transaction.notes || '',
      });
      setError(null);
    }
  }, [transaction]);

  if (!transaction || !form) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'type') {
      setForm((prev) => ({
        ...prev,
        type: value,
        category: cats[value]?.[0] || prev.category,
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await onSave(transaction._id, {
        ...form,
        amount: parseFloat(form.amount),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="modal-backdrop" {...modalBackdrop} onClick={onClose}>
        <motion.div
          className="modal-content glass-card"
          {...modalContent}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-labelledby="edit-modal-title"
        >
          <div className="modal-header">
            <h2 id="edit-modal-title">Edit Transaction</h2>
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="edit-title">Title</label>
              <input
                id="edit-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="edit-amount">Amount</label>
                <input
                  id="edit-amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-type">Type</label>
                <select id="edit-type" name="type" value={form.type} onChange={handleChange}>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="edit-category">Category</label>
                <select
                  id="edit-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  {(cats[form.type] || []).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="edit-date">Date</label>
                <input
                  id="edit-date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="edit-notes">Notes</label>
              <textarea
                id="edit-notes"
                name="notes"
                rows="2"
                value={form.notes}
                onChange={handleChange}
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner size="sm" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default TransactionEditModal;
