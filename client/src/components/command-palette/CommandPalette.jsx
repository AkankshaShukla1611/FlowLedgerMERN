import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCommandPalette } from '../../context/CommandPaletteContext';
import { useTheme } from '../../context/ThemeContext';
import { useDebounce } from '../../hooks/useDebounce';
import { api } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import {
  IconDashboard,
  IconLogout,
  IconMoon,
  IconPlus,
  IconSearch,
  IconSun,
  IconTransactions,
  IconTrendUp,
} from '../icons/Icons';

const NAV_COMMANDS = [
  {
    id: 'nav-overview',
    group: 'Navigation',
    label: 'Go to Dashboard',
    keywords: 'home overview financial',
    icon: IconDashboard,
    shortcut: 'D',
    action: 'navigate',
    payload: { section: 'overview', href: '#overview' },
  },
  {
    id: 'nav-analytics',
    group: 'Navigation',
    label: 'Go to Analytics',
    keywords: 'reports charts insights trends',
    icon: IconTrendUp,
    shortcut: 'A',
    action: 'navigate',
    payload: { section: 'analytics', href: '#analytics' },
  },
  {
    id: 'nav-transactions',
    group: 'Navigation',
    label: 'Go to Transactions',
    keywords: 'list table expenses income',
    icon: IconTransactions,
    shortcut: 'L',
    action: 'navigate',
    payload: { section: 'transactions', href: '#transactions' },
  },
];

const PALETTE_SHORTCUTS = {
  n: 'action-new',
  t: 'action-theme',
  d: 'nav-overview',
  a: 'nav-analytics',
  l: 'nav-transactions',
};

function buildActionCommands(isDark) {
  return [
    {
      id: 'action-new',
      group: 'Actions',
      label: 'New transaction',
      keywords: 'create add expense income',
      icon: IconPlus,
      shortcut: 'N',
      action: 'quickAdd',
    },
    {
      id: 'action-theme',
      group: 'Actions',
      label: isDark ? 'Switch to light mode' : 'Switch to dark mode',
      keywords: 'theme appearance dark light',
      icon: isDark ? IconSun : IconMoon,
      shortcut: 'T',
      action: 'toggleTheme',
    },
    {
      id: 'action-clear-filters',
      group: 'Actions',
      label: 'Clear transaction filters',
      keywords: 'reset filter search',
      icon: IconSearch,
      action: 'clearFilters',
    },
    {
      id: 'action-logout',
      group: 'Actions',
      label: 'Log out',
      keywords: 'sign out exit',
      icon: IconLogout,
      action: 'logout',
    },
  ];
}

function matchesQuery(item, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const haystack = `${item.label} ${item.keywords || ''} ${item.group}`.toLowerCase();
  return haystack.includes(q);
}

function CommandPalette() {
  const { open, closePalette, getActions } = useCommandPalette();
  const { isDark, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [txResults, setTxResults] = useState([]);
  const [txLoading, setTxLoading] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const debouncedQuery = useDebounce(query, 200);

  const staticCommands = useMemo(
    () => [...NAV_COMMANDS, ...buildActionCommands(isDark)],
    [isDark]
  );

  const filteredStatic = useMemo(
    () => staticCommands.filter((cmd) => matchesQuery(cmd, query)),
    [staticCommands, query]
  );

  const transactionCommands = useMemo(
    () =>
      txResults.map((tx) => ({
        id: `tx-${tx._id}`,
        group: 'Transactions',
        label: tx.title,
        subtitle: `${tx.category} · ${formatDate(tx.date)}`,
        amount: tx.amount,
        type: tx.type,
        icon: tx.type === 'income' ? IconPlus : IconTransactions,
        action: 'selectTransaction',
        payload: tx,
      })),
    [txResults]
  );

  const allItems = useMemo(() => {
    const items = [...filteredStatic];
    if (debouncedQuery.trim()) {
      items.push(...transactionCommands);
    }
    return items;
  }, [filteredStatic, transactionCommands, debouncedQuery]);

  const groupedItems = useMemo(() => {
    const groups = {};
    allItems.forEach((item) => {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    });
    return groups;
  }, [allItems]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, allItems.length]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTxResults([]);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const search = debouncedQuery.trim();
    if (!search) {
      setTxResults([]);
      return undefined;
    }

    let cancelled = false;
    setTxLoading(true);

    api
      .getTransactions({ search, limit: 8, sort: '-date' })
      .then((res) => {
        if (!cancelled) setTxResults(res.data || []);
      })
      .catch(() => {
        if (!cancelled) setTxResults([]);
      })
      .finally(() => {
        if (!cancelled) setTxLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, open]);

  const executeItem = useCallback(
    (item) => {
      if (!item) return;

      const actions = getActions();

      switch (item.action) {
        case 'navigate':
          actions.navigate?.(item.payload.section, item.payload.href);
          break;
        case 'quickAdd':
          actions.quickAdd?.();
          break;
        case 'toggleTheme':
          toggleTheme();
          break;
        case 'clearFilters':
          actions.clearFilters?.();
          actions.setSearch?.('');
          break;
        case 'logout':
          actions.logout?.();
          break;
        case 'selectTransaction':
          actions.selectTransaction?.(item.payload);
          actions.navigate?.('transactions', '#transactions');
          break;
        case 'applySearch':
          actions.setSearch?.(item.payload);
          actions.navigate?.('transactions', '#transactions');
          break;
        default:
          break;
      }

      closePalette();
    },
    [closePalette, getActions, toggleTheme]
  );

  const handleKeyDown = (e) => {
    if (!query.trim() && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const commandId = PALETTE_SHORTCUTS[e.key.toLowerCase()];
      if (commandId) {
        e.preventDefault();
        const item = staticCommands.find((c) => c.id === commandId);
        if (item) executeItem(item);
        return;
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % Math.max(allItems.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + allItems.length) % Math.max(allItems.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allItems[selectedIndex]) {
        executeItem(allItems[selectedIndex]);
      } else if (query.trim()) {
        const actions = getActions();
        actions.setSearch?.(query.trim());
        actions.navigate?.('transactions', '#transactions');
        closePalette();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector('[data-selected="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const renderGroups = () => {
    let index = 0;
    return Object.entries(groupedItems).map(([group, items]) => (
      <div key={group} className="cmdk-group">
        <div className="cmdk-group-label">{group}</div>
        {items.map((item) => {
          const currentIndex = index;
          index += 1;
          const isSelected = currentIndex === selectedIndex;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              id={`cmdk-item-${currentIndex}`}
              type="button"
              className={`cmdk-item ${isSelected ? 'cmdk-item-selected' : ''}`}
              data-selected={isSelected}
              onClick={() => executeItem(item)}
              onMouseEnter={() => setSelectedIndex(currentIndex)}
            >
              <span className="cmdk-item-icon">
                <Icon />
              </span>
              <span className="cmdk-item-content">
                <span className="cmdk-item-label">{item.label}</span>
                {item.subtitle && (
                  <span className="cmdk-item-subtitle">{item.subtitle}</span>
                )}
              </span>
              {item.amount != null && (
                <span className={`cmdk-item-amount ${item.type}`}>
                  {item.type === 'income' ? '+' : '−'}
                  {formatCurrency(item.amount)}
                </span>
              )}
              {item.shortcut && (
                <kbd className="cmdk-item-kbd">{item.shortcut}</kbd>
              )}
            </button>
          );
        })}
      </div>
    ));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closePalette}
          role="presentation"
        >
          <motion.div
            className="cmdk-dialog"
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="cmdk-input-wrap">
              <IconSearch />
              <input
                ref={inputRef}
                type="text"
                className="cmdk-input"
                placeholder="Search transactions, pages, or actions..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-autocomplete="list"
                aria-controls="cmdk-list"
                aria-activedescendant={
                  allItems[selectedIndex] ? `cmdk-item-${selectedIndex}` : undefined
                }
              />
              <kbd className="cmdk-esc">ESC</kbd>
            </div>

            <div className="cmdk-list" id="cmdk-list" ref={listRef}>
              {allItems.length === 0 && !txLoading && (
                <div className="cmdk-empty">
                  {query.trim() ? (
                    <>
                      <p>No results for &ldquo;{query}&rdquo;</p>
                      <button
                        type="button"
                        className="cmdk-empty-action"
                        onClick={() => {
                          const actions = getActions();
                          actions.setSearch?.(query.trim());
                          actions.navigate?.('transactions', '#transactions');
                          closePalette();
                        }}
                      >
                        Search transactions for &ldquo;{query}&rdquo;
                      </button>
                    </>
                  ) : (
                    <p>Type to search or pick a command below</p>
                  )}
                </div>
              )}

              {renderGroups()}

              {txLoading && (
                <div className="cmdk-loading">
                  <span className="cmdk-spinner" />
                  Searching transactions...
                </div>
              )}
            </div>

            <div className="cmdk-footer">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> navigate
              </span>
              <span>
                <kbd>↵</kbd> select
              </span>
              <span className="cmdk-footer-shortcuts">
                <kbd>d</kbd> dashboard
                <kbd>l</kbd> transactions
                <kbd>a</kbd> analytics
                <kbd>n</kbd> new
                <kbd>t</kbd> theme
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
