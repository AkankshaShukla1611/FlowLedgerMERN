const express = require('express');
const {
  getTransactions,
  getRecentActivity,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getMonthlySummary,
  getCategories,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/categories', getCategories);
router.get('/summary/monthly', getMonthlySummary);
router.get('/summary', getSummary);
router.get('/recent', getRecentActivity);
router.route('/').get(getTransactions).post(createTransaction);
router.route('/:id').get(getTransaction).put(updateTransaction).delete(deleteTransaction);

module.exports = router;
