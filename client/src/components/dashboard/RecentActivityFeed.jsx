import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '../../utils/format';
import GlassCard from '../ui/GlassCard';

function RecentActivityFeed({ activities, loading, onItemClick }) {
  if (loading) {
    return (
      <GlassCard className="activity-feed dashboard-panel">
        <div className="skeleton skeleton-panel-title" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton skeleton-row" style={{ marginTop: '0.65rem' }} />
        ))}
      </GlassCard>
    );
  }

  return (
    <GlassCard className="activity-feed activity-timeline dashboard-panel" delay={0.08}>
      <h2 className="panel-title">Activity timeline</h2>

      {activities.length === 0 ? (
        <p className="activity-empty">No recent transactions.</p>
      ) : (
        <div className="timeline">
          {activities.map((tx, index) => (
            <motion.div
              key={tx._id}
              className="timeline-item"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="timeline-rail">
                <span className={`timeline-dot ${tx.type}`} />
                {index < activities.length - 1 && <span className="timeline-line" />}
              </div>
              <button
                type="button"
                className="timeline-content"
                onClick={() => onItemClick?.(tx)}
              >
                <div className="timeline-top">
                  <span className="timeline-title">{tx.title}</span>
                  <span className={`timeline-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '−'}
                    {formatCurrency(tx.amount)}
                  </span>
                </div>
                <span className="timeline-meta">
                  {tx.category} · {formatDate(tx.date)}
                </span>
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default RecentActivityFeed;
