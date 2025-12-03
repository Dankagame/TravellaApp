import express from 'express';
import {
  getAllTransactionsForOperator,
  getOperatorTransactionAnalytics,
  getOperatorRevenueSummary
} from '../Controller/OperatorTransactionController.js';
import { verifyOperatorToken } from '../Config/MiddleWare.js';

const router = express.Router();

// All routes require operator authentication
router.use(verifyOperatorToken);

// Transaction routes for operators
router.get('/transactions', getAllTransactionsForOperator);
router.get('/transactions/analytics', getOperatorTransactionAnalytics);
router.get('/revenue/summary', getOperatorRevenueSummary);

export default router;