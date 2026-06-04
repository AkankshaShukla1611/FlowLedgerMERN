import { motion } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { staggerContainer, staggerItem } from '../../utils/motion';
import { formatCurrency } from '../../utils/format';

function InsightCard({ title, value, description, variant }) {
  return (
    <motion.div className={`insight-card insight-${variant}`} variants={staggerItem}>
      <span className="insight-title">{title}</span>
      <span className="insight-value">{value}</span>
      <span className="insight-desc">{description}</span>
    </motion.div>
  );
}

function InsightsPanel({ summary, monthlySummary }) {
  if (!summary) return null;

  const savingsRate =
    summary.totalIncome > 0
      ? Math.round((Math.max(0, summary.balance) / summary.totalIncome) * 100)
      : 0;

  const expenseRatio =
    summary.totalIncome > 0
      ? Math.round((summary.totalExpense / summary.totalIncome) * 100)
      : 0;

  const healthScore = Math.min(
    100,
    Math.max(0, savingsRate + (summary.balance >= 0 ? 20 : 0) - expenseRatio * 0.3)
  );

  const healthLabel =
    healthScore >= 70 ? 'Excellent' : healthScore >= 45 ? 'Good' : 'Needs attention';

  const insights = [
    {
      title: 'Financial health',
      value: healthLabel,
      description: `Score ${Math.round(healthScore)}/100 based on your activity`,
      variant: 'health',
    },
    {
      title: 'Savings rate',
      value: `${savingsRate}%`,
      description: 'Of total income saved this period',
      variant: 'savings',
    },
    {
      title: 'Monthly net',
      value: formatCurrency(monthlySummary?.balance ?? 0),
      description: monthlySummary?.monthLabel || 'Current month',
      variant: 'net',
    },
  ];

  return (
    <GlassCard className="insights-panel dashboard-panel" delay={0.1}>
      <h2 className="panel-title">Insights</h2>
      <motion.div
        className="insights-grid"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {insights.map((item) => (
          <InsightCard key={item.title} {...item} />
        ))}
      </motion.div>
    </GlassCard>
  );
}

export default InsightsPanel;
