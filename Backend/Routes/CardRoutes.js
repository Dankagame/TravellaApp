import express from 'express';
import {
    createCard,
    getCard,
    topUpCard,
    processPayment,
    completeTrip,
    getTransactionHistory,
    getUserAnalytics,
    checkBalance,
    updateCardStatus
} from '../Controller/CardController.js';
import { verifyRegularUserToken } from '../Config/MiddleWare.js';

const router = express.Router();

// All routes require regular user authentication
router.use(verifyRegularUserToken);

// Card management routes
router.post('/create', createCard);
router.get('/details', getCard);
router.get('/balance', checkBalance);
router.patch('/status', updateCardStatus);

// Transaction routes
router.post('/topup', topUpCard);
router.post('/payment', processPayment);
router.patch('/trips/:tripId/complete', completeTrip);

// Analytics and history routes
router.get('/transactions', getTransactionHistory);
router.get('/analytics', getUserAnalytics);

export default router;