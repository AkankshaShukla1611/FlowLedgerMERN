import { motion } from 'framer-motion';
import {
  IconPiggy,
  IconTrendDown,
  IconTrendUp,
  IconWallet,
} from '../icons/Icons';
import { AnimatedCurrency } from '../ui/AnimatedNumber';
import { StatCardSkeleton } from '../ui/Skeleton';
import { hoverLift, staggerContainer, staggerItem } from '../../utils/motion';

function DashboardStats({ summary, loading }) {
  if (loading) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!summary) return null;

  const savings = Math.max(0, summary.balance);
  const savingsRate =
    summary.totalIncome > 0
      ? Math.round((savings / summary.totalIncome) * 100)
      : 0;

  const cards = [
    {
      id: 'balance',
      label: 'Total Balance',
      amount: summary.balance,
      sub: 'Net position',
      icon: IconWallet,
      variant: 'balance',
    },
    {
      id: 'income',
      label: 'Income',
      amount: summary.totalIncome,
      sub: 'All time',
      icon: IconTrendUp,
      variant: 'income',
    },
    {
      id: 'expenses',
      label: 'Expenses',
      amount: summary.totalExpense,
      sub: 'All time',
      icon: IconTrendDown,
      variant: 'expense',
    },
    {
      id: 'savings',
      label: 'Savings',
      amount: savings,
      sub: summary.totalIncome > 0 ? `${savingsRate}% of income` : 'Net savings',
      icon: IconPiggy,
      variant: 'savings',
    },
  ];

  return (
    <motion.div
      className="stats-grid"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            className={`glass-card stat-card stat-card-${card.variant}`}
            variants={staggerItem}
            {...hoverLift}
          >
            <div className="stat-card-shine" aria-hidden="true" />
            <div className="stat-card-top">
              <div className={`stat-icon stat-icon-${card.variant}`}>
                <Icon />
              </div>
            </div>
            <p className="stat-label">{card.label}</p>
            <p className="stat-value">
              <AnimatedCurrency amount={card.amount} />
            </p>
            <p className="stat-sub">{card.sub}</p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

export default DashboardStats;
