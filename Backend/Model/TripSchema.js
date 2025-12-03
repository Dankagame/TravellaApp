import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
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
    busId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bus',
        required: true
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Route',
        required: true
    },
    transactionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true
    },
    startStop: {
        name: String,
        coordinates: {
            latitude: Number,
            longitude: Number
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    endStop: {
        name: String,
        coordinates: {
            latitude: Number,
            longitude: Number
        },
        timestamp: Date
    },
    fare: {
        type: Number,
        required: true,
        min: 0
    },
    distance: {
        type: Number, // in kilometers
        default: 0
    },
    duration: {
        type: Number, // in minutes
        default: 0
    },
    status: {
        type: String,
        enum: ['started', 'in_progress', 'completed', 'cancelled'],
        default: 'started'
    },
    paymentStatus: {
        type: String,
        enum: ['paid', 'failed', 'refunded'],
        default: 'paid'
    },
    discountApplied: {
        type: Number,
        default: 0
    },
    discountType: {
        type: String,
        enum: ['student', 'senior', 'bulk', 'promotion'],
        default: null
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null
    },
    feedback: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Indexes for better performance
tripSchema.index({ userId: 1, createdAt: -1 });
tripSchema.index({ busId: 1, createdAt: -1 });
tripSchema.index({ routeId: 1, createdAt: -1 });
tripSchema.index({ status: 1 });
tripSchema.index({ 'startStop.timestamp': -1 });

// Virtual for trip date
tripSchema.virtual('tripDate').get(function() {
    return this.startStop.timestamp.toISOString().split('T')[0];
});

// Virtual for trip duration in readable format
tripSchema.virtual('formattedDuration').get(function() {
    if (!this.duration) return '0 min';
    const hours = Math.floor(this.duration / 60);
    const minutes = this.duration % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
});

// Methods
tripSchema.methods.completeTrip = function(endStop, coordinates) {
    this.endStop = {
        name: endStop,
        coordinates: coordinates,
        timestamp: new Date()
    };
    this.status = 'completed';
    
    // Calculate duration
    if (this.startStop.timestamp && this.endStop.timestamp) {
        this.duration = Math.round((this.endStop.timestamp - this.startStop.timestamp) / (1000 * 60));
    }
    
    return this.save();
};

tripSchema.methods.cancelTrip = function(reason) {
    this.status = 'cancelled';
    this.metadata = { ...this.metadata, cancellationReason: reason };
    return this.save();
};

tripSchema.methods.rateTrip = function(rating, feedback) {
    this.rating = rating;
    this.feedback = feedback;
    return this.save();
};

// Statics for analytics
tripSchema.statics.getUserTripAnalytics = async function(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                status: 'completed',
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                },
                tripCount: { $sum: 1 },
                totalFare: { $sum: "$fare" },
                totalDistance: { $sum: "$distance" },
                avgDuration: { $avg: "$duration" },
                avgRating: { $avg: "$rating" }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);
};

tripSchema.statics.getPopularRoutes = async function(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                status: 'completed',
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: "$routeId",
                tripCount: { $sum: 1 },
                totalSpent: { $sum: "$fare" },
                avgRating: { $avg: "$rating" }
            }
        },
        {
            $lookup: {
                from: 'routes',
                localField: '_id',
                foreignField: '_id',
                as: 'route'
            }
        },
        {
            $unwind: '$route'
        },
        {
            $sort: { tripCount: -1 }
        },
        {
            $limit: 5
        }
    ]);
};

const Trip = mongoose.model('Trip', tripSchema);

export { Trip };