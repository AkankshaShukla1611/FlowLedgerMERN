import { motion } from 'framer-motion';
import {
  IconChevronLeft,
  IconDashboard,
  IconLogout,
  IconPlus,
  IconTransactions,
  IconTrendUp,
} from '../icons/Icons';
import { getInitials } from '../../utils/format';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: IconDashboard, href: '#overview' },
  { id: 'analytics', label: 'Analytics', icon: IconTrendUp, href: '#analytics' },
  { id: 'transactions', label: 'Transactions', icon: IconTransactions, href: '#transactions' },
];

function Sidebar({
  collapsed,
  onToggleCollapse,
  activeSection,
  onNavigate,
  onLogout,
  onQuickAdd,
  mobileOpen,
  onCloseMobile,
  user,
}) {
  return (
    <>
      {mobileOpen && (
        <motion.button
          type="button"
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-label="Close menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}

      <motion.aside
        className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <span>FL</span>
            </div>
            {!collapsed && (
              <motion.span
                className="sidebar-brand-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Flowledger
              </motion.span>
            )}
          </div>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <IconChevronLeft
              style={{
                transform: collapsed ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.28s ease',
              }}
            />
          </button>
        </div>

        {!collapsed && (
          <motion.button
            type="button"
            className="sidebar-quick-add"
            onClick={onQuickAdd}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <IconPlus />
            <span>New transaction</span>
          </motion.button>
        )}

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.id, item.href)}
                title={collapsed ? item.label : undefined}
                whileHover={{ x: collapsed ? 0 : 2 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="sidebar-nav-icon">
                  <Icon />
                </span>
                {!collapsed && <span className="sidebar-nav-label">{item.label}</span>}
                {isActive && (
                  <motion.span
                    className="sidebar-active-indicator"
                    layoutId="sidebar-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {user && !collapsed && (
            <div className="sidebar-user">
              <div className="sidebar-user-avatar">{getInitials(user.name)}</div>
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-email">{user.email}</span>
              </div>
            </div>
          )}
          <button
            type="button"
            className="sidebar-nav-item sidebar-logout"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <span className="sidebar-nav-icon">
              <IconLogout />
            </span>
            {!collapsed && <span className="sidebar-nav-label">Logout</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
}

export default Sidebar;
