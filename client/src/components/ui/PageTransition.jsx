import { motion } from 'framer-motion';
import { pageTransition } from '../../utils/motion';

function PageTransition({ children, className = '' }) {
  return (
    <motion.div className={className} {...pageTransition}>
      {children}
    </motion.div>
  );
}

export default PageTransition;
