import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cardId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Card',
        required: true
    },
    transactionType: {
        type: String,
        enum: ['topup', 'payment', 'refund', 'transfer'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['mobile_money', 'bank_transfer', 'card', 'cash', 'balance'],
        required: function() {
            return this.transactionType === 'topup';
        }
    },
    paymentReference: {
        type: String,
        sparse: true
    },
    balanceAfter: {
        type: Number,
        required: true
    },
    balanceBefore: {
        type: Number,
        required: true
    },
    busId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bus',
        required: false
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Route',
        required: false
    },
    tripDetails: {
        startStop: String,
        endStop: String,
        distance: Number,
        duration: Number
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: true
});

// Indexes for better performance
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ cardId: 1, createdAt: -1 });
transactionSchema.index({ transactionType: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ paymentReference: 1 }, { sparse: true });

// Virtual for transaction date formatting
transactionSchema.virtual('transactionDate').get(function() {
    return this.createdAt.toISOString().split('T')[0];
});

// Methods
transactionSchema.methods.markCompleted = function() {
    this.status = 'completed';
    return this.save();
};

transactionSchema.methods.markFailed = function(reason) {
    this.status = 'failed';
    this.metadata.failureReason = reason;
    return this.save();
};

// Statics for analytics
transactionSchema.statics.getUserSpendingAnalytics = async function(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                transactionType: 'payment',
                status: 'completed',
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                },
                totalSpent: { $sum: "$amount" },
                tripCount: { $sum: 1 },
                avgAmount: { $avg: "$amount" }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);
};

transactionSchema.statics.getUserTopUpAnalytics = async function(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                transactionType: 'topup',
                status: 'completed',
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: "$paymentMethod",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
                avgAmount: { $avg: "$amount" }
            }
        }
    ]);
};

const Transaction = mongoose.model('Transaction', transactionSchema);

export { Transaction };