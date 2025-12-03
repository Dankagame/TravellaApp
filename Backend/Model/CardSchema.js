import mongoose from 'mongoose';

const cardSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    cardNumber: {
        type: String,
        required: true,
        unique: true,
        length: 16
    },
    balance: {
        type: Number,
        default: 0,
        min: 0
    },
    cardType: {
        type: String,
        enum: ['standard', 'student', 'senior'],
        default: 'standard'
    },
    status: {
        type: String,
        enum: ['active', 'blocked', 'expired'],
        default: 'active'
    },
    issuedDate: {
        type: Date,
        default: Date.now
    },
    expiryDate: {
        type: Date,
        default: function() {
            const date = new Date();
            date.setFullYear(date.getFullYear() + 5); // 5 years validity
            return date;
        }
    },
    lastUsed: {
        type: Date,
        default: null
    },
    totalTopUps: {
        type: Number,
        default: 0
    },
    totalSpent: {
        type: Number,
        default: 0
    },
    tripCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Indexes for better performance
cardSchema.index({ userId: 1 });
cardSchema.index({ cardNumber: 1 });
cardSchema.index({ status: 1 });

// Virtual for checking if card is expired
cardSchema.virtual('isExpired').get(function() {
    return this.expiryDate < new Date();
});

// Virtual for checking if card is valid for transactions
cardSchema.virtual('isValid').get(function() {
    return this.status === 'active' && !this.isExpired;
});

// Methods
cardSchema.methods.addBalance = function(amount) {
    this.balance += amount;
    this.totalTopUps += amount;
    return this.save();
};

cardSchema.methods.deductBalance = function(amount) {
    if (this.balance < amount) {
        throw new Error('Insufficient balance');
    }
    this.balance -= amount;
    this.totalSpent += amount;
    this.tripCount += 1;
    this.lastUsed = new Date();
    return this.save();
};

cardSchema.methods.checkBalance = function() {
    return this.balance;
};

const Card = mongoose.model('Card', cardSchema);

export { Card };