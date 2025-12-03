import mongoose from 'mongoose';

const busSchema = new mongoose.Schema({
  busNumber: {
    type: String,
    required: [true, 'Bus number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  operatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Operator',
    required: [true, 'Operator is required']
  },
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: false
  },
  capacity: {
    type: Number,
    required: [true, 'Bus capacity is required'],
    min: [10, 'Minimum capacity is 10'],
    max: [80, 'Maximum capacity is 80']
  },
  currentPassengers: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'out_of_service'],
    default: 'inactive'
  },
  location: {
    latitude: {
      type: Number,
      required: false
    },
    longitude: {
      type: Number,
      required: false
    }
  },
  busType: {
    type: String,
    enum: ['standard', 'luxury', 'express'],
    default: 'standard'
  },
  plateNumber: {
    type: String,
    required: [true, 'Plate number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  manufactureYear: {
    type: Number,
    required: [true, 'Manufacture year is required'],
    min: 2000,
    max: new Date().getFullYear()
  },
  lastMaintenance: {
    type: Date,
    default: Date.now
  },
  nextMaintenance: {
    type: Date,
    required: false
  },
  fuelType: {
    type: String,
    enum: ['diesel', 'petrol', 'electric', 'hybrid'],
    default: 'diesel'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for operator details
busSchema.virtual('operator', {
  ref: 'Operator',
  localField: 'operatorId',
  foreignField: '_id',
  justOne: true
});

// Virtual for route details
busSchema.virtual('route', {
  ref: 'Route',
  localField: 'routeId',
  foreignField: '_id',
  justOne: true
});

// Virtual for utilization percentage
busSchema.virtual('utilizationPercentage').get(function() {
  return this.capacity > 0 ? Math.round((this.currentPassengers / this.capacity) * 100) : 0;
});

// Pre-save middleware to set next maintenance date
busSchema.pre('save', async function() {
  // Set next maintenance to 6 months after last maintenance (or from now if new)
  if (!this.nextMaintenance) {
    const baseDate = this.lastMaintenance || new Date();
    const nextDate = new Date(baseDate);
    nextDate.setMonth(nextDate.getMonth() + 6);
    this.nextMaintenance = nextDate;
  }
});

// Index for better query performance
busSchema.index({ operatorId: 1, status: 1 });
busSchema.index({ routeId: 1 });
busSchema.index({ busNumber: 1 });
busSchema.index({ plateNumber: 1 });

// Static method to find buses by operator
busSchema.statics.findByOperator = function(operatorId) {
  return this.find({ operatorId }).populate('operator route');
};

// Instance method to check if maintenance is due
busSchema.methods.isMaintenanceDue = function() {
  return new Date() >= this.nextMaintenance;
};

const Bus = mongoose.model('Bus', busSchema);

export default Bus;