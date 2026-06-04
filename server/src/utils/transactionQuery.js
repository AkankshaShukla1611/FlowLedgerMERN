const ALLOWED_SORT_FIELDS = {
  date: 'date',
  '-date': '-date',
  amount: 'amount',
  '-amount': '-amount',
  title: 'title',
  '-title': '-title',
  createdAt: 'createdAt',
  '-createdAt': '-createdAt',
};

const buildUserFilter = (userId, query) => {
  const filter = { user: userId };

  if (query.type && ['income', 'expense'].includes(query.type)) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.search && query.search.trim()) {
    const searchRegex = { $regex: query.search.trim(), $options: 'i' };
    filter.$or = [{ title: searchRegex }, { category: searchRegex }, { notes: searchRegex }];
  }

  if (query.month && query.year) {
    const month = parseInt(query.month, 10);
    const year = parseInt(query.year, 10);
    if (month >= 1 && month <= 12 && year >= 1970) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);
      filter.date = { $gte: start, $lt: end };
    }
  } else {
    if (query.dateFrom || query.dateTo) {
      filter.date = {};
      if (query.dateFrom) {
        filter.date.$gte = new Date(query.dateFrom);
      }
      if (query.dateTo) {
        const end = new Date(query.dateTo);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }
  }

  return filter;
};

const parseSort = (sortParam) => {
  return ALLOWED_SORT_FIELDS[sortParam] || '-date';
};

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

const getMonthRange = (month, year) => {
  const m = month ?? new Date().getMonth() + 1;
  const y = year ?? new Date().getFullYear();
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 1);
  return { start, end, month: m, year: y };
};

const computeSummary = (transactions) => {
  const summary = transactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') {
        acc.totalIncome += tx.amount;
      } else {
        acc.totalExpense += tx.amount;
      }
      return acc;
    },
    { totalIncome: 0, totalExpense: 0 }
  );

  summary.balance = summary.totalIncome - summary.totalExpense;
  summary.transactionCount = transactions.length;

  return summary;
};

const sanitizeTransactionBody = (body) => {
  const allowed = ['title', 'amount', 'type', 'category', 'date', 'notes'];
  const sanitized = {};

  allowed.forEach((key) => {
    if (body[key] !== undefined) {
      sanitized[key] = body[key];
    }
  });

  return sanitized;
};

module.exports = {
  buildUserFilter,
  parseSort,
  parsePagination,
  getMonthRange,
  computeSummary,
  sanitizeTransactionBody,
};
