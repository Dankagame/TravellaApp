import { Transaction } from '../Model/TransactionSchema.js';
import Bus from '../Model/BusSchema.js';
import Route from '../Model/RouteSchema.js';
import { User } from '../Model/UseScehma.js';
import mongoose from 'mongoose';

// Get all transactions for operator
export const getAllTransactionsForOperator = async (req, res) => {
  try {
    const operatorId = req.user.userId;
    const {
      page = 1,
      limit = 50,
      type,
      status,
      startDate,
      endDate,
      busId,
      routeId
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Filter by transaction type
    if (type) filter.transactionType = type;
    
    // Filter by status
    if (status) filter.status = status;
    
    // Filter by date range
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    // Filter by specific bus (if operator owns it)
    if (busId) filter.busId = busId;
    
    // Filter by specific route (if operator owns buses on it)
    if (routeId) filter.routeId = routeId;

    // Get all buses owned by this operator
    const operatorBuses = await Bus.find({ operatorId }).select('_id');
    const busIds = operatorBuses.map(bus => bus._id);
    
    // Only show transactions related to operator's buses
    filter.busId = { $in: busIds };

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get transactions with populated data
    const transactions = await Transaction.find(filter)
      .populate('userId', 'name email')
      .populate('cardId', 'cardNumber balance')
      .populate('busId', 'busNumber plateNumber')
      .populate('routeId', 'name routeNumber startPoint endPoint')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const totalTransactions = await Transaction.countDocuments(filter);
    const totalPages = Math.ceil(totalTransactions / limit);

    res.status(200).json({
      success: true,
      message: 'Transactions fetched successfully',
      data: {
        transactions,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalTransactions,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error fetching operator transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching transactions',
      error: error.message
    });
  }
};

// Get transaction analytics for operator
export const getOperatorTransactionAnalytics = async (req, res) => {
  try {
    const operatorId = req.user.userId;
    const {
      period = 'month',
      startDate,
      endDate
    } = req.query;

    // Get operator's buses
    const operatorBuses = await Bus.find({ operatorId }).select('_id');
    const busIds = operatorBuses.map(bus => bus._id);

    // Set date range based on period
    let dateFilter = {};
    const now = new Date();
    
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      switch (period) {
        case 'day':
          dateFilter = {
            createdAt: {
              $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate())
            }
          };
          break;
        case 'week':
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - 7);
          dateFilter = { createdAt: { $gte: weekStart } };
          break;
        case 'month':
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          dateFilter = { createdAt: { $gte: monthStart } };
          break;
        case 'year':
          const yearStart = new Date(now.getFullYear(), 0, 1);
          dateFilter = { createdAt: { $gte: yearStart } };
          break;
      }
    }

    // Daily revenue analytics
    const dailyRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          ...dateFilter
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          revenue: { $sum: "$amount" },
          tripCount: { $sum: 1 },
          avgAmount: { $avg: "$amount" }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Revenue by route
    const routeRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          ...dateFilter
        }
      },
      {
        $lookup: {
          from: 'routes',
          localField: 'routeId',
          foreignField: '_id',
          as: 'route'
        }
      },
      {
        $unwind: '$route'
      },
      {
        $group: {
          _id: '$routeId',
          routeName: { $first: '$route.name' },
          routeNumber: { $first: '$route.routeNumber' },
          revenue: { $sum: '$amount' },
          tripCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      {
        $sort: { revenue: -1 }
      }
    ]);

    // Revenue by bus
    const busRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          ...dateFilter
        }
      },
      {
        $lookup: {
          from: 'buses',
          localField: 'busId',
          foreignField: '_id',
          as: 'bus'
        }
      },
      {
        $unwind: '$bus'
      },
      {
        $group: {
          _id: '$busId',
          busNumber: { $first: '$bus.busNumber' },
          plateNumber: { $first: '$bus.plateNumber' },
          revenue: { $sum: '$amount' },
          tripCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      {
        $sort: { revenue: -1 }
      }
    ]);

    // Transaction type distribution
    const transactionTypes = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          status: 'completed',
          ...dateFilter
        }
      },
      {
        $group: {
          _id: '$transactionType',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'Transaction analytics fetched successfully',
      data: {
        dailyRevenue,
        routeRevenue,
        busRevenue,
        transactionTypes,
        period
      }
    });

  } catch (error) {
    console.error('Error fetching operator transaction analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
};

// Get revenue summary for operator
export const getOperatorRevenueSummary = async (req, res) => {
  try {
    const operatorId = req.user.userId;

    // Get operator's buses
    const operatorBuses = await Bus.find({ operatorId }).select('_id');
    const busIds = operatorBuses.map(bus => bus._id);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeek = new Date(now);
    thisWeek.setDate(now.getDate() - 7);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYear = new Date(now.getFullYear(), 0, 1);

    // Today's revenue
    const todayRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          createdAt: { $gte: today }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avg: { $avg: '$amount' }
        }
      }
    ]);

    // This week's revenue
    const weekRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          createdAt: { $gte: thisWeek }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avg: { $avg: '$amount' }
        }
      }
    ]);

    // This month's revenue
    const monthRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          createdAt: { $gte: thisMonth }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avg: { $avg: '$amount' }
        }
      }
    ]);

    // This year's revenue
    const yearRevenue = await Transaction.aggregate([
      {
        $match: {
          busId: { $in: busIds },
          transactionType: 'payment',
          status: 'completed',
          createdAt: { $gte: thisYear }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avg: { $avg: '$amount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'Revenue summary fetched successfully',
      data: {
        today: todayRevenue[0] || { total: 0, count: 0, avg: 0 },
        week: weekRevenue[0] || { total: 0, count: 0, avg: 0 },
        month: monthRevenue[0] || { total: 0, count: 0, avg: 0 },
        year: yearRevenue[0] || { total: 0, count: 0, avg: 0 }
      }
    });

  } catch (error) {
    console.error('Error fetching operator revenue summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching revenue summary',
      error: error.message
    });
  }
};