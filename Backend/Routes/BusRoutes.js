import express from 'express';
import {
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  updateBusStatus,
  updateBusLocation,
  getBusesByOperator,
  deleteBus
} from '../Controller/BusController.js';
import { authenticateToken, verifyOperatorToken } from '../Config/MiddleWare.js';

const router = express.Router();

// Public routes
router.get('/', getAllBuses);
router.get('/:id', getBusById);

// Protected routes for operators (require operator authentication)
router.post('/', verifyOperatorToken, createBus);
router.put('/:id', verifyOperatorToken, updateBus);
router.patch('/:id/status', verifyOperatorToken, updateBusStatus);
router.patch('/:id/location', verifyOperatorToken, updateBusLocation);
router.get('/operator/my-buses', verifyOperatorToken, getBusesByOperator);
router.delete('/:id', verifyOperatorToken, deleteBus);

export default router;