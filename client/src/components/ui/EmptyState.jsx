import { motion } from 'framer-motion';

function EmptyState({ icon = '📋', title, description, action, className = '' }) {
  return (
    <motion.div
      className={`empty-state-premium ${className}`.trim()}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="empty-state-icon-wrap"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="empty-state-icon">{icon}</span>
      </motion.div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </motion.div>
  );
}

export default EmptyState;
