import { motion } from 'framer-motion';
import { hoverLift } from '../../utils/motion';

function GlassCard({ children, className = '', delay = 0, hover = false, ...props }) {
  const motionProps = hover ? hoverLift : {};

  return (
    <motion.div
      className={`glass-card ${className}`.trim()}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      {...motionProps}
      {...props}
    >
      <div className="glass-card-highlight" aria-hidden="true" />
      {children}
    </motion.div>
  );
}

export default GlassCard;
