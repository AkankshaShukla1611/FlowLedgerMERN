const Transaction = require('../models/Transaction');
const { TRANSACTION_CATEGORIES } = require('../constants/categories');
const {
  buildUserFilter,
  parseSort,
  parsePagination,
  getMonthRange,
  computeSummary,
  sanitizeTransactionBody,
} = require('../utils/transactionQuery');

const getTransactions = async (req, res, next) => {
  try {
    const filter = buildUserFilter(req.user._id, req.query);
    const sort = parseSort(req.query.sort);
    const { page, limit, skip } = parsePagination(req.query);

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort(sort).skip(skip).limit(limit),
      Transaction.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRecentActivity = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
    const filter = buildUserFilter(req.user._id, req.query);

    const transactions = await Transaction.find(filter)
      .sort('-date')
      .limit(limit);

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const createTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.create({
      ...sanitizeTransactionBody(req.body),
      user: req.user._id,
    });
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      sanitizeTransactionBody(req.body),
      {
        new: true,
        runValidators: true,
      }
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ success: true, message: 'Transaction deleted', data: transaction });
  } catch (error) {
    next(error);
  }
};

const getSummary = async (req, res, next) => {
  try {
    const filter = buildUserFilter(req.user._id, req.query);
    const transactions = await Transaction.find(filter);
    const summary = computeSummary(transactions);

    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

const getMonthlySummary = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const { start, end } = getMonthRange(month, year);

    const userId = req.user._id;
    const monthFilter = { user: userId, date: { $gte: start, $lt: end } };

    const [transactions, prevMonthRange] = await Promise.all([
      Transaction.find(monthFilter),
      (async () => {
        const prevMonth = month === 1 ? 12 : month - 1;
        const prevYear = month === 1 ? year - 1 : year;
        const prev = getMonthRange(prevMonth, prevYear);
        return Transaction.find({
          user: userId,
          date: { $gte: prev.start, $lt: prev.end },
        });
      })(),
    ]);

    const summary = computeSummary(transactions);
    const prevSummary = computeSummary(prevMonthRange);

    const monthLabel = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const pctChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    res.json({
      success: true,
      data: {
        month,
        year,
        monthLabel,
        ...summary,
        savings: Math.max(0, summary.balance),
        comparison: {
          incomeChange: pctChange(summary.totalIncome, prevSummary.totalIncome),
          expenseChange: pctChange(summary.totalExpense, prevSummary.totalExpense),
          balanceChange: pctChange(summary.balance, prevSummary.balance),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const usedCategories = await Transaction.distinct('category', {
      user: req.user._id,
    });

    res.json({
      success: true,
      data: {
        categories: TRANSACTION_CATEGORIES,
        usedCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransactions,
  getRecentActivity,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getMonthlySummary,
  getCategories,
};
