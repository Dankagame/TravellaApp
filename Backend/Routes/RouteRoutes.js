import express from 'express';
import {
  getAllRoutes,
  getRouteById,
  getRouteStops,
  createRoute,
  updateRoute,
  getActiveRoutes,
  deleteRoute
} from '../Controller/RouteController.js';
import { authenticateToken, verifyOperatorToken } from '../Config/MiddleWare.js';

const router = express.Router();

// Public routes
router.get('/', getAllRoutes);
router.get('/active', getActiveRoutes);
router.get('/:id', getRouteById);
router.get('/:id/stops', getRouteStops);

// Protected routes (admin and operators)
router.post('/', verifyOperatorToken, createRoute);  // Allow operators to create routes

// Admin-only routes 
router.use(authenticateToken);
router.put('/:id', updateRoute);
router.delete('/:id', deleteRoute);

export default router;