import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopNavbar from '../components/layout/TopNavbar';
import { useCommandPalette } from '../context/CommandPaletteContext';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';
import '../styles/command-palette.css';
import '../styles/transactions-premium.css';

const SIDEBAR_KEY = 'flowledger-sidebar-collapsed';

function DashboardLayoutInner({ children, activeSection, onSectionChange }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { registerActions } = useCommandPalette();
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem(SIDEBAR_KEY) === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(collapsed));
  }, [collapsed]);

  const scrollTo = useCallback((selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleNavigate = useCallback(
    (sectionId, href) => {
      onSectionChange?.(sectionId);
      setMobileOpen(false);
      if (href.startsWith('#')) scrollTo(href);
    },
    [onSectionChange, scrollTo]
  );

  const handleQuickAdd = useCallback(() => {
    onSectionChange?.('transactions');
    setMobileOpen(false);
    setTimeout(() => scrollTo('#transactions'), 100);
  }, [onSectionChange, scrollTo]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  useEffect(() => {
    registerActions({
      navigate: handleNavigate,
      quickAdd: handleQuickAdd,
      logout: handleLogout,
    });
  }, [registerActions, handleNavigate, handleQuickAdd, handleLogout]);

  return (
    <div className={`dashboard-shell ${collapsed ? 'sidebar-is-collapsed' : ''}`}>
      <div className="dashboard-mesh" aria-hidden="true" />
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onQuickAdd={handleQuickAdd}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={user}
      />

      <div className="dashboard-main">
        <TopNavbar
          user={user}
          onMenuClick={() => setMobileOpen(true)}
          onQuickAdd={handleQuickAdd}
        />

        <div className="dashboard-scroll">{children}</div>
      </div>
    </div>
  );
}

function DashboardLayout(props) {
  return <DashboardLayoutInner {...props} />;
}

export default DashboardLayout;
