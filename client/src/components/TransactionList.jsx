import { motion, AnimatePresence } from 'framer-motion';
import { IconEdit, IconTrash } from './icons/Icons';
import { formatCurrency, formatDate } from '../utils/format';
import EmptyState from './ui/EmptyState';
import Spinner from './Spinner';

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

function TransactionList({ transactions, onDelete, onEdit, loading, hasFilters }) {
  if (loading) {
    return (
      <div className="tx-list-loading">
        <Spinner size="md" />
        <p>Loading transactions...</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="tx-list-empty">
        <EmptyState
          className="tx-empty-premium"
          icon="💳"
          title={hasFilters ? 'No matches found' : 'No transactions yet'}
          description={
            hasFilters
              ? 'Try adjusting your filters or search from the command palette (Ctrl+K).'
              : 'Add your first transaction using Quick add or press N in the command palette.'
          }
        />
      </div>
    );
  }

  return (
    <div className="tx-list-premium">
      <div className="tx-list-columns" aria-hidden="true">
        <span>Transaction</span>
        <span className="tx-col-category">Category</span>
        <span className="tx-col-date">Date</span>
        <span className="tx-col-amount">Amount</span>
        <span className="tx-col-actions" />
      </div>

      <div className="tx-list-body">
        <AnimatePresence mode="popLayout">
          {transactions.map((tx, index) => (
            <motion.article
              key={tx._id}
              className="tx-list-row"
              variants={rowVariants}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ delay: Math.min(index * 0.025, 0.2), duration: 0.28 }}
              layout
            >
              <div className="tx-row-main">
                <span className={`tx-type-dot ${tx.type}`} aria-hidden="true" />
                <div className="tx-row-title-wrap">
                  <span className="tx-row-title">{tx.title}</span>
                  {tx.notes && <span className="tx-row-notes">{tx.notes}</span>}
                </div>
              </div>

              <div className="tx-row-meta-mobile">
                <span className={`tx-category-badge ${tx.type}`}>{tx.category}</span>
                <time className="tx-row-date" dateTime={tx.date}>
                  {formatDate(tx.date)}
                </time>
              </div>

              <span className={`tx-category-badge tx-row-category ${tx.type}`}>
                {tx.category}
              </span>

              <time className="tx-row-date" dateTime={tx.date}>
                {formatDate(tx.date)}
              </time>

              <div className={`tx-row-amount ${tx.type}`}>
                <span className="tx-row-amount-sign">{tx.type === 'income' ? '+' : '−'}</span>
                {formatCurrency(tx.amount)}
              </div>

              <div className="tx-row-actions">
                <motion.button
                  type="button"
                  className="tx-action-btn"
                  onClick={() => onEdit(tx)}
                  aria-label={`Edit ${tx.title}`}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <IconEdit />
                </motion.button>
                <motion.button
                  type="button"
                  className="tx-action-btn tx-action-danger"
                  onClick={() => onDelete(tx._id)}
                  aria-label={`Delete ${tx.title}`}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <IconTrash />
                </motion.button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default TransactionList;
