import { SORT_OPTIONS } from '../../constants/categories';

function TransactionFilters({ filters, categories, onChange, onReset }) {
  const expenseCategories = categories?.expense || [];
  const incomeCategories = categories?.income || [];
  const allCategories = [...new Set([...incomeCategories, ...expenseCategories])].sort();

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const handleMonthFilter = (e) => {
    const value = e.target.value;
    if (!value) {
      onChange({ month: '', year: '', dateFrom: '', dateTo: '' });
      return;
    }
    const [year, month] = value.split('-');
    onChange({ month, year, dateFrom: '', dateTo: '' });
  };

  const monthValue =
    filters.month && filters.year ? `${filters.year}-${String(filters.month).padStart(2, '0')}` : '';

  const hasActiveFilters =
    filters.type ||
    filters.category ||
    filters.month ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.search;

  return (
    <div className="tx-filters-premium">
      <div className="tx-filters-head">
        <span className="tx-filters-title">Filter & sort</span>
        {hasActiveFilters && (
          <button type="button" className="tx-filters-clear" onClick={onReset}>
            Clear all
          </button>
        )}
      </div>

      <div className="tx-filters-grid">
        <div className="tx-filter-field">
          <label htmlFor="filter-type">Type</label>
          <select
            id="filter-type"
            value={filters.type}
            onChange={(e) => onChange({ type: e.target.value })}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="tx-filter-field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            <option value="">All categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="tx-filter-field">
          <label htmlFor="filter-month">Month</label>
          <input
            id="filter-month"
            type="month"
            value={monthValue}
            max={currentMonth}
            onChange={handleMonthFilter}
          />
        </div>

        <div className="tx-filter-field">
          <label htmlFor="filter-sort">Sort by</label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="tx-filters-dates">
        <div className="tx-filter-field">
          <label htmlFor="filter-from">From</label>
          <input
            id="filter-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) =>
              onChange({ dateFrom: e.target.value, month: '', year: '' })
            }
          />
        </div>
        <div className="tx-filter-field">
          <label htmlFor="filter-to">To</label>
          <input
            id="filter-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) =>
              onChange({ dateTo: e.target.value, month: '', year: '' })
            }
          />
        </div>
      </div>
    </div>
  );
}

export default TransactionFilters;
