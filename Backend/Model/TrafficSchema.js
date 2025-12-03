import mongoose from 'mongoose';

const trafficSchema = new mongoose.Schema({
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: [true, 'Route is required']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  coordinates: {
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180
    }
  },
  status: {
    type: String,
    enum: ['clear', 'light', 'moderate', 'heavy', 'blocked'],
    required: [true, 'Traffic status is required']
  },
  severity: {
    type: Number,
    min: 0,
    max: 5,
    required: [true, 'Severity level is required']
  },
  estimatedDelay: {
    type: Number, // in minutes
    default: 0,
    min: 0
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  cause: {
    type: String,
    enum: ['accident', 'construction', 'weather', 'event', 'breakdown', 'rush_hour', 'other'],
    default: 'other'
  },
  reportedBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false
    },
    userType: {
      type: String,
      enum: ['operator', 'passenger', 'admin', 'system'],
      default: 'system'
    },
    name: {
      type: String,
      trim: true
    }
  },
  affectedBuses: [{
    type: String,
    trim: true
  }],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date,
    required: false
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  verifiedAt: {
    type: Date,
    required: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for route details
trafficSchema.virtual('route', {
  ref: 'Route',
  localField: 'routeId',
  foreignField: '_id',
  justOne: true
});

// Virtual for duration
trafficSchema.virtual('duration').get(function() {
  const end = this.endTime || new Date();
  const start = this.startTime;
  return Math.round((end - start) / (1000 * 60)); // in minutes
});

// Virtual for status color
trafficSchema.virtual('statusColor').get(function() {
  const colors = {
    'clear': '#10B981',     // green
    'light': '#F59E0B',     // yellow
    'moderate': '#F97316',  // orange
    'heavy': '#EF4444',     // red
    'blocked': '#7C2D12'    // dark red
  };
  return colors[this.status] || '#6B7280';
});

// Pre-save middleware to auto-resolve old traffic reports
trafficSchema.pre('save', function(next) {
  // Auto-resolve if older than 4 hours and not manually resolved
  const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
  if (this.startTime < fourHoursAgo && !this.isResolved) {
    this.isResolved = true;
    this.endTime = new Date();
  }
  
  // Set priority based on severity
  if (this.severity >= 4) {
    this.priority = 'critical';
  } else if (this.severity >= 3) {
    this.priority = 'high';
  } else if (this.severity >= 2) {
    this.priority = 'medium';
  } else {
    this.priority = 'low';
  }
  
  next();
});

// Index for better query performance
trafficSchema.index({ routeId: 1, isResolved: 1 });
trafficSchema.index({ status: 1, severity: -1 });
trafficSchema.index({ startTime: -1 });
trafficSchema.index({ coordinates: '2dsphere' });

// Static method to find active traffic
trafficSchema.statics.findActive = function() {
  return this.find({ isResolved: false }).populate('route');
};

// Static method to find by route
trafficSchema.statics.findByRoute = function(routeId) {
  return this.find({ routeId, isResolved: false }).sort({ startTime: -1 });
};

// Instance method to resolve traffic
trafficSchema.methods.resolve = function() {
  this.isResolved = true;
  this.endTime = new Date();
  return this.save();
};

const Traffic = mongoose.model('Traffic', trafficSchema);

export default Traffic;