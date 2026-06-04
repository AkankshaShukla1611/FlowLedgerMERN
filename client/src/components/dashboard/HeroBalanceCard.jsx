import { motion } from 'framer-motion';
import { AnimatedCurrency } from '../ui/AnimatedNumber';
import { IconWallet } from '../icons/Icons';
import { hoverLift } from '../../utils/motion';

function MiniSparkline({ data }) {
  if (!data?.length) return null;

  const max = Math.max(...data.map((d) => d.value), 1);
  const width = 200;
  const height = 48;
  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1 || 1)) * width;
      const y = height - (d.value / max) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${points} ${width},${height}`}
        fill="url(#sparkGrad)"
      />
      <polyline
        points={points}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeroBalanceCard({ summary, monthlySummary, recentActivity }) {
  const balance = summary?.balance ?? 0;
  const trend = monthlySummary?.comparison?.balanceChange ?? 0;
  const trendLabel = trend >= 0 ? `+${trend}%` : `${trend}%`;
  const trendPositive = trend >= 0;

  const sparkData = (recentActivity || [])
    .slice()
    .reverse()
    .map((tx) => ({
      value: tx.type === 'income' ? tx.amount : -tx.amount,
    }));

  return (
    <motion.div
      className="hero-balance glass-card"
      {...hoverLift}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="hero-balance-glow" aria-hidden="true" />
      <div className="hero-balance-inner">
        <div className="hero-balance-left">
          <div className="hero-balance-badge">
            <IconWallet />
            <span>Total balance</span>
          </div>
          <div className="hero-balance-amount">
            <AnimatedCurrency amount={balance} />
          </div>
          <div className="hero-balance-meta">
            <span className={`trend-pill ${trendPositive ? 'trend-up' : 'trend-down'}`}>
              {trendLabel} vs last month
            </span>
            <span className="hero-meta-dot">·</span>
            <span>{summary?.transactionCount ?? 0} total transactions</span>
          </div>
        </div>
        <div className="hero-balance-chart">
          <MiniSparkline data={sparkData} />
        </div>
      </div>
    </motion.div>
  );
}

export default HeroBalanceCard;
