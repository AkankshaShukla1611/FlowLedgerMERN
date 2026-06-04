import { motion } from 'framer-motion';
import { IconSearch } from '../icons/Icons';

function CommandSearch({ onOpen }) {
  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/.test(navigator.platform);

  return (
    <motion.button
      type="button"
      className="command-search"
      onClick={onOpen}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      aria-label="Open command palette"
    >
      <IconSearch />
      <span className="command-search-placeholder">Search or type a command...</span>
      <kbd className="command-kbd" aria-hidden="true">
        {isMac ? '⌘' : 'Ctrl'}K
      </kbd>
    </motion.button>
  );
}

export default CommandSearch;
