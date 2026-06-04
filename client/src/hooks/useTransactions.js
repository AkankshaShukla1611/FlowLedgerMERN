import { useCallback, useEffect, useState } from 'react';
import { TRANSACTION_CATEGORIES } from '../constants/categories';
import { api } from '../services/api';

const DEFAULT_FILTERS = {
  search: '',
  type: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  month: '',
  year: '',
  sort: '-date',
  page: 1,
  limit: 10,
};

export function useTransactions() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [summary, setSummary] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [categories, setCategories] = useState(TRANSACTION_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState(null);

  const buildParams = useCallback((overrides = {}) => {
    const merged = { ...filters, ...overrides };
    const params = {
      sort: merged.sort,
      page: merged.page,
      limit: merged.limit,
    };

    if (merged.search?.trim()) params.search = merged.search.trim();
    if (merged.type) params.type = merged.type;
    if (merged.category) params.category = merged.category;
    if (merged.dateFrom) params.dateFrom = merged.dateFrom;
    if (merged.dateTo) params.dateTo = merged.dateTo;
    if (merged.month) params.month = merged.month;
    if (merged.year) params.year = merged.year;

    return params;
  }, [filters]);

  const fetchOverview = useCallback(async () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [summaryRes, monthlyRes, recentRes, categoriesRes] = await Promise.all([
      api.getSummary(),
      api.getMonthlySummary({ month, year }),
      api.getRecentActivity({ limit: 8 }),
      api.getCategories(),
    ]);

    setSummary(summaryRes.data);
    setMonthlySummary(monthlyRes.data);
    setRecentActivity(recentRes.data);
    if (categoriesRes.data?.categories) {
      setCategories(categoriesRes.data.categories);
    }
  }, []);

  const fetchTransactions = useCallback(
    async (overrides = {}) => {
      setListLoading(true);
      try {
        const res = await api.getTransactions(buildParams(overrides));
        setTransactions(res.data);
        setPagination(res.pagination);
      } catch (err) {
        setError(err.message);
      } finally {
        setListLoading(false);
      }
    },
    [buildParams]
  );

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        await fetchOverview();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [fetchOverview]);

  useEffect(() => {
    if (loading) return;
    fetchTransactions();
  }, [
    loading,
    filters.search,
    filters.type,
    filters.category,
    filters.dateFrom,
    filters.dateTo,
    filters.month,
    filters.year,
    filters.sort,
    filters.page,
    filters.limit,
  ]);

  const updateFilters = useCallback((updates) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
      page: updates.page !== undefined ? updates.page : 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const setSearch = useCallback((search) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    await Promise.all([fetchOverview(), fetchTransactions()]);
  }, [fetchOverview, fetchTransactions]);

  const addTransaction = async (payload) => {
    const res = await api.createTransaction(payload);
    await refresh();
    return res.data;
  };

  const editTransaction = async (id, payload) => {
    const res = await api.updateTransaction(id, payload);
    await refresh();
    return res.data;
  };

  const removeTransaction = async (id) => {
    await api.deleteTransaction(id);
    const nextPage =
      transactions.length === 1 && filters.page > 1 ? filters.page - 1 : filters.page;
    if (nextPage !== filters.page) {
      setFilters((prev) => ({ ...prev, page: nextPage }));
    } else {
      await refresh();
    }
  };

  const fetchMonthlySummary = useCallback(async (month, year) => {
    const res = await api.getMonthlySummary({ month, year });
    setMonthlySummary(res.data);
    return res.data;
  }, []);

  return {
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
    refresh,
    fetchMonthlySummary,
  };
};
