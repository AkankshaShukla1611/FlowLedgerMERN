import { motion } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { formatCurrency } from '../../utils/format';

function FinancialChart({ transactions }) {
  const byDay = {};

  (transactions || []).forEach((tx) => {
    const key = new Date(tx.date).toLocaleDateString('en-US', { weekday: 'short' });
    if (!byDay[key]) byDay[key] = { income: 0, expense: 0 };
    if (tx.type === 'income') byDay[key].income += tx.amount;
    else byDay[key].expense += tx.amount;
  });

  const days = Object.keys(byDay).slice(-7);
  const maxVal = Math.max(
    ...days.flatMap((d) => [byDay[d].income, byDay[d].expense]),
    1
  );

  return (
    <GlassCard className="chart-card dashboard-panel" delay={0.12}>
      <div className="chart-header">
        <h2 className="panel-title">Cash flow</h2>
        <div className="chart-legend">
          <span className="legend-item income">Income</span>
          <span className="legend-item expense">Expense</span>
        </div>
      </div>

      {days.length === 0 ? (
        <div className="chart-empty">
          <p>No chart data yet. Add transactions to visualize your cash flow by day.</p>
        </div>
      ) : (
        <div className="chart-bars">
          {days.map((day, i) => (
            <motion.div
              key={day}
              className="chart-bar-group"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="chart-bar-pair">
                <motion.div
                  className="chart-bar income"
                  initial={{ height: 0 }}
                  animate={{ height: `${(byDay[day].income / maxVal) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  title={formatCurrency(byDay[day].income)}
                />
                <motion.div
                  className="chart-bar expense"
                  initial={{ height: 0 }}
                  animate={{ height: `${(byDay[day].expense / maxVal) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.05 + 0.05 }}
                  title={formatCurrency(byDay[day].expense)}
                />
              </div>
              <span className="chart-bar-label">{day}</span>
            </motion.div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default FinancialChart;
