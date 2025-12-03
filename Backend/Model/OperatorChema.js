import mongoose from 'mongoose';

const OperatorSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        minlength: [2, 'Company name must be at least 2 characters'],
        maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^(\+250|0)?[7][0-9]{8}$/, 'Please enter a valid Rwanda phone number']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    Role: {
        type: String,
        default: 'Operator',
        enum: ['Operator']
    },
    licenseNumber: {
        type: String,
        required: false,
        trim: true,
        unique: true,
        sparse: true
    },
    businessRegistration: {
        type: String,
        required: false,
        trim: true
    },
    address: {
        street: String,
        city: String,
        district: String,
        country: { type: String, default: 'Rwanda' }
    },
    contactPerson: {
        name: String,
        title: String,
        phone: String,
        email: String
    },
    operatingLicense: {
        number: String,
        issuedDate: Date,
        expiryDate: Date,
        isValid: { type: Boolean, default: true }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verifiedAt: {
        type: Date,
        required: false
    },
    lastLogin: {
        type: Date,
        required: false
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for buses count
OperatorSchema.virtual('busCount', {
    ref: 'Bus',
    localField: '_id',
    foreignField: 'operatorId',
    count: true
});

// Index for better query performance
OperatorSchema.index({ email: 1 });
OperatorSchema.index({ companyName: 1 });
OperatorSchema.index({ isActive: 1, isVerified: 1 });

// Static method to find by email
OperatorSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Instance method to verify operator
OperatorSchema.methods.verify = function() {
    this.isVerified = true;
    this.verifiedAt = new Date();
    return this.save();
};

const Operator = mongoose.model('Operator', OperatorSchema);

export { Operator };
export default Operator;