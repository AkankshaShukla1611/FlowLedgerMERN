import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/format';
import GlassCard from '../ui/GlassCard';

function ChangeBadge({ value, label }) {
  const isPositive = value >= 0;
  const isExpense = label === 'expense';
  const good = isExpense ? value <= 0 : value >= 0;

  return (
    <span className={`change-badge ${good ? 'change-good' : 'change-bad'}`}>
      {isPositive ? '+' : ''}
      {value}% {label}
    </span>
  );
}

function MonthlySummaryCard({ monthlySummary, onMonthChange, loading }) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  );

  if (loading || !monthlySummary) {
    return (
      <GlassCard className="monthly-summary-card dashboard-panel">
        <div className="skeleton skeleton-panel-title" />
        <div className="skeleton skeleton-value" style={{ marginTop: '1rem' }} />
        <div className="skeleton skeleton-label" style={{ marginTop: '0.5rem' }} />
      </GlassCard>
    );
  }

  const handleMonthChange = async (e) => {
    const value = e.target.value;
    setSelectedMonth(value);
    const [year, month] = value.split('-');
    await onMonthChange?.(parseInt(month, 10), parseInt(year, 10));
  };

  return (
    <GlassCard className="monthly-summary-card dashboard-panel" delay={0.05}>
      <div className="monthly-summary-header">
        <div>
          <h2 className="panel-title">Monthly Summary</h2>
          <p className="monthly-summary-period">{monthlySummary.monthLabel}</p>
        </div>
        <input
          type="month"
          className="month-picker"
          value={selectedMonth}
          onChange={handleMonthChange}
          aria-label="Select month"
        />
      </div>

      <motion.div
        className="monthly-summary-balance"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        key={monthlySummary.monthLabel}
      >
        <span className="monthly-balance-label">Net balance</span>
        <span className="monthly-balance-value">{formatCurrency(monthlySummary.balance)}</span>
      </motion.div>

      <div className="monthly-summary-grid">
        <div className="monthly-stat">
          <span className="monthly-stat-label">Income</span>
          <span className="monthly-stat-value income">{formatCurrency(monthlySummary.totalIncome)}</span>
          {monthlySummary.comparison && (
            <ChangeBadge value={monthlySummary.comparison.incomeChange} label="income" />
          )}
        </div>
        <div className="monthly-stat">
          <span className="monthly-stat-label">Expenses</span>
          <span className="monthly-stat-value expense">{formatCurrency(monthlySummary.totalExpense)}</span>
          {monthlySummary.comparison && (
            <ChangeBadge value={monthlySummary.comparison.expenseChange} label="expense" />
          )}
        </div>
        <div className="monthly-stat">
          <span className="monthly-stat-label">Savings</span>
          <span className="monthly-stat-value savings">{formatCurrency(monthlySummary.savings)}</span>
          <span className="monthly-stat-meta">{monthlySummary.transactionCount} transactions</span>
        </div>
      </div>
    </GlassCard>
  );
}

export default MonthlySummaryCard;
