import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardStats from '../components/dashboard/DashboardStats';
import FinancialChart from '../components/dashboard/FinancialChart';
import HeroBalanceCard from '../components/dashboard/HeroBalanceCard';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import MonthlySummaryCard from '../components/dashboard/MonthlySummaryCard';
import RecentActivityFeed from '../components/dashboard/RecentActivityFeed';
import TransactionEditModal from '../components/transactions/TransactionEditModal';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionPagination from '../components/transactions/TransactionPagination';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import GlassCard from '../components/ui/GlassCard';
import PageTransition from '../components/ui/PageTransition';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import CommandPalette from '../components/command-palette/CommandPalette';
import DashboardLayout from '../layouts/DashboardLayout';
import { useTransactions } from '../hooks/useTransactions';
import { useToast } from '../context/ToastContext';
import {
  CommandPaletteProvider,
  useCommandPalette,
} from '../context/CommandPaletteContext';

function Dashboard() {
  return (
    <CommandPaletteProvider>
      <DashboardPage />
      <CommandPalette />
    </CommandPaletteProvider>
  );
}

function DashboardPage() {
  const [activeSection, setActiveSection] = useState('overview');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const { showSuccess, showError } = useToast();

  const {
    transactions,
    pagination,
    summary,
    monthlySummary,
    recentActivity,
    categories,
    filters,
    loading,
    listLoading,
    error,
    updateFilters,
    resetFilters,
    setSearch,
    setPage,
    addTransaction,
    editTransaction,
    removeTransaction,
    fetchMonthlySummary,
  } = useTransactions();

  const { registerActions } = useCommandPalette();

  useEffect(() => {
    registerActions({
      clearFilters: resetFilters,
      setSearch,
      selectTransaction: setEditingTransaction,
    });
  }, [registerActions, resetFilters, setSearch]);

  useEffect(() => {
    if (loading) return undefined;

    const sections = ['overview', 'analytics', 'transactions']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading]);

  const hasActiveFilters = Boolean(
    filters.type ||
      filters.category ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.month ||
      filters.search
  );

  const handleDelete = async (id) => {
    setDeleteError(null);
    try {
      await removeTransaction(id);
      showSuccess('Transaction deleted');
    } catch (err) {
      setDeleteError(err.message);
      showError(err.message);
    }
  };

  const handleEdit = async (id, payload) => {
    try {
      await editTransaction(id, payload);
      showSuccess('Transaction updated');
    } catch (err) {
      showError(err.message);
      throw err;
    }
  };

  const handleAdd = async (payload) => {
    await addTransaction(payload);
    showSuccess('Transaction added');
  };

  return (
    <DashboardLayout activeSection={activeSection} onSectionChange={setActiveSection}>
      <DashboardContent
          loading={loading}
          listLoading={listLoading}
          error={error}
          deleteError={deleteError}
          summary={summary}
          monthlySummary={monthlySummary}
          recentActivity={recentActivity}
          categories={categories}
          transactions={transactions}
          pagination={pagination}
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          updateFilters={updateFilters}
          resetFilters={resetFilters}
          setSearch={setSearch}
          setPage={setPage}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onEditClick={setEditingTransaction}
          onEditSave={handleEdit}
          onCloseEdit={() => setEditingTransaction(null)}
          editingTransaction={editingTransaction}
          fetchMonthlySummary={fetchMonthlySummary}
        />
    </DashboardLayout>
  );
}

function DashboardContent(props) {
  const {
    loading,
    listLoading,
    error,
    deleteError,
    summary,
    monthlySummary,
    recentActivity,
    categories,
    transactions,
    pagination,
    filters,
    hasActiveFilters,
    updateFilters,
    resetFilters,
    setSearch,
    setPage,
    onAdd,
    onDelete,
    onEditClick,
    onEditSave,
    onCloseEdit,
    editingTransaction,
    fetchMonthlySummary,
  } = props;

  const searchQuery = filters.search || '';

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <PageTransition className="dashboard-content">
      <motion.section
        id="overview"
        className="dashboard-section page-header"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="page-eyebrow">Welcome back</p>
        <h1>Financial overview</h1>
        <p className="page-subtitle">Track, analyze, and optimize your money in one place.</p>
      </motion.section>

      {(error || deleteError) && (
        <motion.div
          className="error-banner"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          {error || deleteError}
        </motion.div>
      )}

      <HeroBalanceCard
        summary={summary}
        monthlySummary={monthlySummary}
        recentActivity={recentActivity}
      />

      <DashboardStats summary={summary} loading={false} />

      <section id="analytics" className="dashboard-section analytics-section">
        <div className="section-header tx-section-head">
          <h2>Analytics</h2>
          <p>Insights and spending trends at a glance</p>
        </div>
        <div className="overview-grid-2">
          <InsightsPanel summary={summary} monthlySummary={monthlySummary} />
          <FinancialChart transactions={recentActivity} />
        </div>
      </section>

      <div className="overview-grid dashboard-section">
        <MonthlySummaryCard
          monthlySummary={monthlySummary}
          onMonthChange={fetchMonthlySummary}
          loading={false}
        />
        <RecentActivityFeed
          activities={recentActivity}
          loading={false}
          onItemClick={onEditClick}
        />
      </div>

      <section id="transactions" className="dashboard-section transactions-section-premium">
        <div className="tx-section-head">
          <h2>Transactions</h2>
          <p>Search with Ctrl+K, filter, sort, and manage every transaction in one place.</p>
        </div>

        <div className="tx-layout-grid">
          <GlassCard className="dashboard-panel tx-quick-add-card" delay={0.1}>
            <h2 className="panel-title">Quick add</h2>
            <TransactionForm onSubmit={onAdd} categories={categories} />
          </GlassCard>

          <GlassCard className="transactions-panel-premium" delay={0.15}>
            <div className="tx-panel-top">
              <h2 className="panel-title">All transactions</h2>
              {pagination?.total != null && (
                <div className="tx-panel-meta">
                  <span className="tx-count-badge">{pagination.total} total</span>
                </div>
              )}
            </div>

            <div className="tx-panel-body">
              <TransactionFilters
                filters={filters}
                categories={categories}
                onChange={updateFilters}
                onReset={resetFilters}
              />

              <TransactionList
                transactions={transactions}
                onDelete={onDelete}
                onEdit={onEditClick}
                loading={listLoading}
                hasFilters={hasActiveFilters || Boolean(searchQuery)}
              />

              <TransactionPagination pagination={pagination} onPageChange={setPage} />
            </div>
          </GlassCard>
        </div>
      </section>

      <TransactionEditModal
        transaction={editingTransaction}
        categories={categories}
        onClose={onCloseEdit}
        onSave={onEditSave}
      />
    </PageTransition>
  );
}

export default Dashboard;
