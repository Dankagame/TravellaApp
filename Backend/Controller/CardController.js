import { Card } from '../Model/CardSchema.js';
import { Transaction } from '../Model/TransactionSchema.js';
import { Trip } from '../Model/TripSchema.js';
import { User } from '../Model/UseScehma.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Generate unique card number
const generateCardNumber = () => {
    const prefix = '4200'; // Custom prefix for TapGo cards
    const randomDigits = crypto.randomBytes(6).toString('hex').slice(0, 12);
    return prefix + randomDigits;
};

// Create card for user
export const createCard = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;

        // Check if user already has a card
        const existingCard = await Card.findOne({ userId });
        if (existingCard) {
            return res.status(400).json({
                success: false,
                message: 'User already has a card',
                data: existingCard
            });
        }

        // Generate unique card number
        let cardNumber;
        let isUnique = false;
        
        while (!isUnique) {
            cardNumber = generateCardNumber();
            const existingCardNumber = await Card.findOne({ cardNumber });
            if (!existingCardNumber) {
                isUnique = true;
            }
        }

        // Create new card
        const newCard = new Card({
            userId,
            cardNumber,
            cardType: req.body.cardType || 'standard'
        });

        await newCard.save();

        // Update user with card reference
        await User.findByIdAndUpdate(userId, { 
            cardId: newCard._id,
            tapGoCardNumber: cardNumber
        });

        res.status(201).json({
            success: true,
            message: 'Card created successfully',
            data: newCard
        });

    } catch (error) {
        console.error('Create card error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create card',
            error: error.message
        });
    }
};

// Get user card details
export const getCard = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;

        const card = await Card.findOne({ userId }).populate('userId', 'fullName email');
        
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        res.status(200).json({
            success: true,
            card: card,
            data: card
        });

    } catch (error) {
        console.error('Get card error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve card',
            error: error.message
        });
    }
};

// Top up card balance
export const topUpCard = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;
        const { amount, paymentMethod, paymentReference } = req.body;

        // Validation
        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid amount is required'
            });
        }

        if (!paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Payment method is required'
            });
        }

        // Find user card
        const card = await Card.findOne({ userId });
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        if (!card.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Card is not valid for transactions'
            });
        }

        const balanceBefore = card.balance;

        // Create transaction record
        const transaction = new Transaction({
            userId,
            cardId: card._id,
            transactionType: 'topup',
            amount,
            description: `Card top-up via ${paymentMethod}`,
            paymentMethod,
            paymentReference,
            balanceBefore,
            balanceAfter: balanceBefore + amount,
            status: 'completed' // In real app, this would be 'pending' until payment confirmation
        });

        await transaction.save();

        // Update card balance
        await card.addBalance(amount);

        res.status(200).json({
            success: true,
            message: 'Card topped up successfully',
            data: {
                transaction,
                newBalance: card.balance
            }
        });

    } catch (error) {
        console.error('Top up error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to top up card',
            error: error.message
        });
    }
};

// Process payment (route or bus)
export const processPayment = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;
        const { busId, routeId, fare, amount, startStop, startCoordinates, description, type = 'payment', routeName } = req.body;

        const paymentAmount = amount || fare;
        
        // Validation
        if (!paymentAmount || paymentAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid payment amount is required'
            });
        }

        // For route payments, only routeId is required; for bus payments, busId is required
        if (type === 'route_payment') {
            if (!routeId) {
                return res.status(400).json({
                    success: false,
                    message: 'Route ID is required for route payment'
                });
            }
        } else {
            if (!busId || !routeId) {
                return res.status(400).json({
                    success: false,
                    message: 'Bus ID and Route ID are required for bus payment'
                });
            }
        }

        // Find user card
        const card = await Card.findOne({ userId });
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        if (!card.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Card is not valid for transactions'
            });
        }

        if (card.balance < paymentAmount) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance',
                currentBalance: card.balance,
                requiredAmount: paymentAmount
            });
        }

        const balanceBefore = card.balance;

        // Create payment transaction
        const transactionData = {
            userId,
            cardId: card._id,
            transactionType: 'payment',
            amount: paymentAmount,
            description: description || (type === 'route_payment' ? `Route payment - ${routeName}` : 'Bus fare payment'),
            balanceBefore,
            balanceAfter: balanceBefore - paymentAmount,
            status: 'completed'
        };

        if (busId) transactionData.busId = busId;
        if (routeId) transactionData.routeId = routeId;

        // Add trip details for bus payments
        if (type !== 'route_payment') {
            transactionData.tripDetails = {
                startStop,
                distance: 0, // Will be updated when trip completes
                duration: 0  // Will be updated when trip completes
            };
        }

        const transaction = new Transaction(transactionData);
        await transaction.save();

        // Deduct from card balance
        await card.deductBalance(paymentAmount);

        const responseData = {
            transaction,
            newBalance: card.balance
        };

        // Create trip record only for bus payments (actual rides)
        if (type !== 'route_payment' && busId) {
            const trip = new Trip({
                userId,
                cardId: card._id,
                busId,
                routeId,
                transactionId: transaction._id,
                startStop: {
                    name: startStop,
                    coordinates: startCoordinates,
                    timestamp: new Date()
                },
                fare: paymentAmount,
                status: 'started'
            });

            await trip.save();
            responseData.trip = trip;
        }

        res.status(200).json({
            success: true,
            message: `${type === 'route_payment' ? 'Route payment' : 'Bus payment'} processed successfully`,
            data: responseData
        });

    } catch (error) {
        console.error('Process payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process payment',
            error: error.message
        });
    }
};

// Complete trip
export const completeTrip = async (req, res) => {
    try {
        const { tripId } = req.params;
        const { endStop, endCoordinates, distance } = req.body;

        const trip = await Trip.findById(tripId);
        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Complete the trip
        await trip.completeTrip(endStop, endCoordinates);
        
        // Update distance if provided
        if (distance) {
            trip.distance = distance;
            await trip.save();
        }

        // Update transaction with trip details
        await Transaction.findByIdAndUpdate(trip.transactionId, {
            'tripDetails.endStop': endStop,
            'tripDetails.distance': distance || 0,
            'tripDetails.duration': trip.duration || 0
        });

        res.status(200).json({
            success: true,
            message: 'Trip completed successfully',
            data: trip
        });

    } catch (error) {
        console.error('Complete trip error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to complete trip',
            error: error.message
        });
    }
};

// Get transaction history
export const getTransactionHistory = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;
        const { page = 1, limit = 20, type = 'all' } = req.query;

        const skip = (page - 1) * limit;
        
        let filter = { userId };
        if (type !== 'all') {
            filter.transactionType = type;
        }

        const transactions = await Transaction.find(filter)
            .populate('busId', 'busNumber licensePlate')
            .populate('routeId', 'name startPoint endPoint')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Transaction.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: {
                transactions,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / limit),
                    hasNext: skip + transactions.length < total,
                    hasPrev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('Get transaction history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve transaction history',
            error: error.message
        });
    }
};

// Get user analytics
export const getUserAnalytics = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;
        const { days = 30 } = req.query;

        const card = await Card.findOne({ userId });
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        // Get spending analytics
        const spendingAnalytics = await Transaction.getUserSpendingAnalytics(userId, parseInt(days));
        
        // Get top-up analytics
        const topUpAnalytics = await Transaction.getUserTopUpAnalytics(userId, parseInt(days));
        
        // Get trip analytics
        const tripAnalytics = await Trip.getUserTripAnalytics(userId, parseInt(days));
        
        // Get popular routes
        const popularRoutes = await Trip.getPopularRoutes(userId, parseInt(days));

        // Calculate summary statistics
        const totalSpent = spendingAnalytics.reduce((sum, day) => sum + day.totalSpent, 0);
        const totalTrips = spendingAnalytics.reduce((sum, day) => sum + day.tripCount, 0);
        const avgDailySpend = totalSpent / (parseInt(days) || 1);
        const avgTripCost = totalTrips > 0 ? totalSpent / totalTrips : 0;

        const totalTopUps = topUpAnalytics.reduce((sum, method) => sum + method.totalAmount, 0);
        const topUpCount = topUpAnalytics.reduce((sum, method) => sum + method.count, 0);

        res.status(200).json({
            success: true,
            data: {
                card: {
                    balance: card.balance,
                    totalTopUps: card.totalTopUps,
                    totalSpent: card.totalSpent,
                    tripCount: card.tripCount
                },
                summary: {
                    totalSpent,
                    totalTrips,
                    avgDailySpend: Math.round(avgDailySpend * 100) / 100,
                    avgTripCost: Math.round(avgTripCost * 100) / 100,
                    totalTopUps,
                    topUpCount,
                    period: `${days} days`
                },
                charts: {
                    spendingOverTime: spendingAnalytics,
                    topUpByMethod: topUpAnalytics,
                    tripAnalytics: tripAnalytics,
                    popularRoutes: popularRoutes
                }
            }
        });

    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve analytics',
            error: error.message
        });
    }
};

// Check card balance
export const checkBalance = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;

        const card = await Card.findOne({ userId });
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                balance: card.balance,
                cardNumber: card.cardNumber,
                status: card.status,
                isValid: card.isValid
            }
        });

    } catch (error) {
        console.error('Check balance error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check balance',
            error: error.message
        });
    }
};

// Block/Unblock card
export const updateCardStatus = async (req, res) => {
    try {
        const userId = req.user.id || req.user.userId;
        const { status } = req.body;

        if (!['active', 'blocked'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be active or blocked'
            });
        }

        const card = await Card.findOne({ userId });
        if (!card) {
            return res.status(404).json({
                success: false,
                message: 'Card not found'
            });
        }

        card.status = status;
        await card.save();

        res.status(200).json({
            success: true,
            message: `Card ${status} successfully`,
            data: card
        });

    } catch (error) {
        console.error('Update card status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update card status',
            error: error.message
        });
    }
};