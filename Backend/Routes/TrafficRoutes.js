import express from 'express';
import {
  getAllTraffic,
  getTrafficByRoute,
  getTrafficById,
  createTrafficReport,
  updateTrafficReport,
  resolveTrafficReport,
  verifyTrafficReport,
  getActiveTraffic,
  deleteTrafficReport
} from '../Controller/TrafficController.js';
import { authenticateToken } from '../Config/MiddleWare.js';

const router = express.Router();

// Public routes
router.get('/', getAllTraffic);
router.get('/active', getActiveTraffic);
router.get('/route/:routeId', getTrafficByRoute);
router.get('/:id', getTrafficById);

// Protected routes (require authentication)
// Create traffic report - allows both operators and regular users
router.post('/', authenticateToken, createTrafficReport);

// Update traffic report - requires authentication
router.put('/:id', authenticateToken, updateTrafficReport);

// Resolve traffic report - operators can resolve, regular users can resolve their own
router.patch('/:id/resolve', authenticateToken, resolveTrafficReport);

// Verify traffic report - operators only
router.patch('/:id/verify', authenticateToken, verifyTrafficReport);

// Admin only routes
router.delete('/:id', authenticateToken, deleteTrafficReport);

export default router;