import mongoose from 'mongoose';

const routeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Route name is required'],
    trim: true
  },
  routeNumber: {
    type: String,
    required: [true, 'Route number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  startPoint: {
    type: String,
    required: [true, 'Start point is required'],
    trim: true
  },
  endPoint: {
    type: String,
    required: [true, 'End point is required'],
    trim: true
  },
  distance: {
    type: Number,
    required: [true, 'Distance is required'],
    min: [0.1, 'Distance must be at least 0.1 km']
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: [true, 'Estimated duration is required'],
    min: [5, 'Duration must be at least 5 minutes']
  },
  fare: {
    type: Number,
    required: [true, 'Fare is required'],
    min: [50, 'Minimum fare is 50 RWF']
  },
  stops: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    order: {
      type: Number,
      required: true
    },
    location: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    },
    estimatedArrival: {
      type: Number, // minutes from start
      required: false
    }
  }],
  operatingHours: {
    start: {
      type: String,
      required: [true, 'Operating start time is required'],
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    end: {
      type: String,
      required: [true, 'Operating end time is required'],
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    }
  },
  frequency: {
    type: Number, // minutes between buses
    required: [true, 'Frequency is required'],
    min: [5, 'Minimum frequency is 5 minutes'],
    max: [120, 'Maximum frequency is 120 minutes']
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'suspended', 'pending'],
    default: 'active'
  },
  routeType: {
    type: String,
    enum: ['urban', 'suburban', 'intercity', 'express'],
    default: 'urban'
  },
  color: {
    type: String,
    required: false,
    match: /^#[0-9A-Fa-f]{6}$/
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

// Virtual for total stops count
routeSchema.virtual('totalStops').get(function() {
  return this.stops ? this.stops.length : 0;
});

// Virtual for buses using this route
routeSchema.virtual('buses', {
  ref: 'Bus',
  localField: '_id',
  foreignField: 'routeId'
});

// Pre-save middleware to sort stops by order
routeSchema.pre('save', async function() {
  if (this.stops && this.stops.length > 0) {
    this.stops.sort((a, b) => a.order - b.order);
  }
});

// Index for better query performance
routeSchema.index({ routeNumber: 1 });
routeSchema.index({ status: 1 });
routeSchema.index({ routeType: 1 });

// Static method to find active routes
routeSchema.statics.findActive = function() {
  return this.find({ status: 'active', isActive: true });
};

// Instance method to check if route is operational
routeSchema.methods.isOperational = function() {
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  return this.status === 'active' && 
         this.isActive && 
         currentTime >= this.operatingHours.start && 
         currentTime <= this.operatingHours.end;
};

const Route = mongoose.model('Route', routeSchema);

export default Route;