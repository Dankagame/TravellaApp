import Bus from '../Model/BusSchema.js';
import { Operator } from '../Model/OperatorChema.js';
import Route from '../Model/RouteSchema.js';

// Get all buses with filtering options
export const getAllBuses = async (req, res) => {
  try {
    const { 
      operatorId, 
      routeId, 
      status, 
      busType,
      page = 1, 
      limit = 50 
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    if (operatorId) filter.operatorId = operatorId;
    if (routeId) filter.routeId = routeId;
    if (status) filter.status = status;
    if (busType) filter.busType = busType;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get buses with populated data
    const buses = await Bus.find(filter)
      .populate('operator', 'companyName email phone')
      .populate('route', 'name routeNumber startPoint endPoint')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Bus.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: buses,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching buses',
      error: error.message
    });
  }
};

// Get bus by ID
export const getBusById = async (req, res) => {
  try {
    const { id } = req.params;

    const bus = await Bus.findById(id)
      .populate('operator', 'companyName email phone')
      .populate('route', 'name routeNumber startPoint endPoint stops');

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    res.status(200).json({
      success: true,
      data: bus
    });
  } catch (error) {
    console.error('Error fetching bus:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bus',
      error: error.message
    });
  }
};

// Create new bus (only for operators)
export const createBus = async (req, res) => {
  try {
    console.log('Creating bus with data:', req.body);
    console.log('User info:', req.user);
    
    const { 
      busNumber,
      capacity,
      busType,
      plateNumber,
      manufactureYear,
      fuelType,
      routeId
    } = req.body;

    // Check if user is an operator
    if (!req.user || req.user.role !== 'Operator') {
      return res.status(403).json({
        success: false,
        message: 'Only operators can create buses'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;
    console.log('Using operatorId:', operatorId);

    // Check if route exists (if provided)
    if (routeId) {
      const route = await Route.findById(routeId);
      if (!route) {
        return res.status(404).json({
          success: false,
          message: 'Route not found'
        });
      }
    }

    // Check for duplicate bus number or plate number
    const existingBus = await Bus.findOne({
      $or: [
        { busNumber: busNumber.toUpperCase() },
        { plateNumber: plateNumber.toUpperCase() }
      ]
    });

    if (existingBus) {
      return res.status(400).json({
        success: false,
        message: 'Bus number or plate number already exists'
      });
    }

    // Create new bus
    const newBus = new Bus({
      busNumber: busNumber.toUpperCase(),
      operatorId: operatorId,
      capacity,
      busType,
      plateNumber: plateNumber.toUpperCase(),
      manufactureYear,
      fuelType,
      routeId: routeId || null
    });

    console.log('New bus object before save:', newBus.toObject());
    await newBus.save();
    console.log('Bus saved successfully');

    // Populate the response
    await newBus.populate('operator', 'companyName email phone');
    if (routeId) {
      await newBus.populate('route', 'name routeNumber startPoint endPoint');
    }

    res.status(201).json({
      success: true,
      message: 'Bus created successfully',
      data: newBus
    });
  } catch (error) {
    console.error('Error creating bus:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating bus',
      error: error.message
    });
  }
};

// Update bus (only by operator who owns it)
export const updateBus = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if user is an operator
    if (!req.user || req.user.role !== 'Operator') {
      return res.status(403).json({
        success: false,
        message: 'Only operators can update buses'
      });
    }

    // Find the bus
    const bus = await Bus.findById(id);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;

    // Verify operator owns this bus
    if (!bus.operatorId.equals(operatorId)) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own buses'
      });
    }

    // Validate route if being updated
    if (updates.routeId) {
      const route = await Route.findById(updates.routeId);
      if (!route) {
        return res.status(404).json({
          success: false,
          message: 'Route not found'
        });
      }
    }

    // Update the bus
    const updatedBus = await Bus.findByIdAndUpdate(
      id,
      { ...updates },
      { new: true, runValidators: true }
    )
      .populate('operator', 'companyName email phone')
      .populate('route', 'name routeNumber startPoint endPoint');

    res.status(200).json({
      success: true,
      message: 'Bus updated successfully',
      data: updatedBus
    });
  } catch (error) {
    console.error('Error updating bus:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating bus',
      error: error.message
    });
  }
};

// Update bus status
export const updateBusStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['active', 'inactive', 'maintenance', 'out_of_service'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    // Check if user is an operator
    if (!req.user || req.user.role !== 'Operator') {
      return res.status(403).json({
        success: false,
        message: 'Only operators can update bus status'
      });
    }

    const bus = await Bus.findById(id);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;

    // Verify operator owns this bus
    if (!bus.operatorId.equals(operatorId)) {
      return res.status(403).json({
        success: false,
        message: 'You can only update status of your own buses'
      });
    }

    // Update status
    bus.status = status;
    await bus.save();

    res.status(200).json({
      success: true,
      message: 'Bus status updated successfully',
      data: { id: bus._id, status: bus.status }
    });
  } catch (error) {
    console.error('Error updating bus status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating bus status',
      error: error.message
    });
  }
};

// Update bus location
export const updateBusLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;

    // Validate coordinates
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinate values'
      });
    }

    // Check if user is an operator
    if (!req.user || req.user.role !== 'Operator') {
      return res.status(403).json({
        success: false,
        message: 'Only operators can update bus location'
      });
    }

    const bus = await Bus.findById(id);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;

    // Verify operator owns this bus
    if (!bus.operatorId.equals(operatorId)) {
      return res.status(403).json({
        success: false,
        message: 'You can only update location of your own buses'
      });
    }

    // Update location
    bus.location = { latitude, longitude };
    await bus.save();

    res.status(200).json({
      success: true,
      message: 'Bus location updated successfully',
      data: {
        id: bus._id,
        location: bus.location
      }
    });
  } catch (error) {
    console.error('Error updating bus location:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating bus location',
      error: error.message
    });
  }
};

// Get buses by operator
export const getBusesByOperator = async (req, res) => {
  try {
    console.log('getBusesByOperator called - req.user:', req.user);
    
    // Check if user is an operator (updated check)
    if (!req.user || req.user.role !== 'Operator') {
      console.log('Access denied - user role:', req.user?.role);
      return res.status(403).json({
        success: false,
        message: 'Only operators can access this endpoint'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;
    console.log('Using operatorId:', operatorId);

    const buses = await Bus.find({ 
      operatorId: operatorId, 
      isActive: true 
    })
    .populate('route', 'name routeNumber startPoint endPoint')
    .sort({ createdAt: -1 });

    console.log('Found buses:', buses.length);

    res.status(200).json({
      success: true,
      data: buses,
      count: buses.length
    });
  } catch (error) {
    console.error('Error fetching operator buses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching buses',
      error: error.message
    });
  }
};

// Delete bus (soft delete)
export const deleteBus = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is an operator
    if (!req.user || req.user.role !== 'Operator') {
      return res.status(403).json({
        success: false,
        message: 'Only operators can delete buses'
      });
    }

    const bus = await Bus.findById(id);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Use the operator ID directly from the authenticated user
    const operatorId = req.user.operatorDetails?.operatorId || req.user.userId;

    // Verify operator owns this bus
    if (!bus.operatorId.equals(operatorId)) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own buses'
      });
    }

    // Soft delete
    bus.isActive = false;
    await bus.save();

    res.status(200).json({
      success: true,
      message: 'Bus deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting bus:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting bus',
      error: error.message
    });
  }
};