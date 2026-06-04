import { motion } from 'framer-motion';
import { IconBell, IconMenu, IconMoon, IconPlus, IconSun } from '../icons/Icons';
import { useTheme } from '../../context/ThemeContext';
import { getInitials } from '../../utils/format';
import CommandSearch from './CommandSearch';
import { useCommandPalette } from '../../context/CommandPaletteContext';

function TopNavbar({
  user,
  onMenuClick,
  onQuickAdd,
  notificationCount = 0,
}) {
  const { toggleTheme, isDark } = useTheme();
  const { openPalette } = useCommandPalette();

  return (
    <header className="top-navbar-float">
      <motion.div
        className="top-navbar"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="navbar-left">
          <motion.button
            type="button"
            className="navbar-icon-btn navbar-menu-btn"
            onClick={onMenuClick}
            aria-label="Open menu"
            whileTap={{ scale: 0.92 }}
          >
            <IconMenu />
          </motion.button>

          <CommandSearch onOpen={openPalette} />
        </div>

        <div className="navbar-right">
          <motion.button
            type="button"
            className="btn-quick-action"
            onClick={onQuickAdd}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <IconPlus />
            <span className="btn-quick-label">Add</span>
          </motion.button>

          <motion.button
            type="button"
            className="navbar-icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
          >
            {isDark ? <IconSun /> : <IconMoon />}
          </motion.button>

          <motion.button
            type="button"
            className="navbar-icon-btn navbar-notifications"
            aria-label="Notifications"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
          >
            <IconBell />
            {notificationCount > 0 && (
              <span className="notification-badge">{notificationCount}</span>
            )}
          </motion.button>

          <div className="navbar-user">
            <div className="navbar-avatar">{getInitials(user?.name)}</div>
            <div className="navbar-user-info">
              <span className="navbar-user-name">{user?.name}</span>
              <span className="navbar-user-email">{user?.email}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </header>
  );
}

export default TopNavbar;
