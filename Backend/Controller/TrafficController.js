import Traffic from '../Model/TrafficSchema.js';
import Route from '../Model/RouteSchema.js';

// Get all traffic reports
export const getAllTraffic = async (req, res) => {
  try {
    const {
      routeId,
      status,
      isResolved,
      severity,
      priority,
      page = 1,
      limit = 50
    } = req.query;

    // Build filter object
    const filter = {};
    if (routeId) filter.routeId = routeId;
    if (status) filter.status = status;
    if (isResolved !== undefined) filter.isResolved = isResolved === 'true';
    if (severity) filter.severity = { $gte: parseInt(severity) };
    if (priority) filter.priority = priority;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get traffic reports with populated data
    const traffic = await Traffic.find(filter)
      .populate('route', 'name routeNumber startPoint endPoint')
      .populate('verifiedBy', 'name email')
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Traffic.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: traffic,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching traffic reports:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching traffic reports',
      error: error.message
    });
  }
};

// Get traffic by route
export const getTrafficByRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const { includeResolved = 'false' } = req.query;

    // Verify route exists
    const route = await Route.findById(routeId);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    const filter = { routeId };
    if (includeResolved !== 'true') {
      filter.isResolved = false;
    }

    const traffic = await Traffic.find(filter)
      .populate('route', 'name routeNumber')
      .sort({ startTime: -1 });

    res.status(200).json({
      success: true,
      data: traffic,
      count: traffic.length
    });
  } catch (error) {
    console.error('Error fetching route traffic:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching route traffic',
      error: error.message
    });
  }
};

// Get traffic by ID
export const getTrafficById = async (req, res) => {
  try {
    const { id } = req.params;

    const traffic = await Traffic.findById(id)
      .populate('route', 'name routeNumber startPoint endPoint')
      .populate('verifiedBy', 'name email');

    if (!traffic) {
      return res.status(404).json({
        success: false,
        message: 'Traffic report not found'
      });
    }

    res.status(200).json({
      success: true,
      data: traffic
    });
  } catch (error) {
    console.error('Error fetching traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching traffic report',
      error: error.message
    });
  }
};

// Create new traffic report
export const createTrafficReport = async (req, res) => {
  try {
    const {
      routeId,
      location,
      coordinates,
      status,
      severity,
      description,
      cause,
      affectedBuses,
      estimatedDelay
    } = req.body;

    // Verify route exists
    const route = await Route.findById(routeId);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Validate coordinates
    if (!coordinates || 
        typeof coordinates.latitude !== 'number' || 
        typeof coordinates.longitude !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid coordinates (latitude, longitude) are required'
      });
    }

    // Set reporter information
    const reportedBy = {
      userType: 'system'
    };

    if (req.user) {
      reportedBy.userId = req.user.id;
      reportedBy.userType = req.user.role || 'passenger';
      reportedBy.name = req.user.name;
    }

    // Create new traffic report
    const newTraffic = new Traffic({
      routeId,
      location,
      coordinates,
      status,
      severity: severity || 1,
      description,
      cause: cause || 'other',
      reportedBy,
      affectedBuses: affectedBuses || [],
      estimatedDelay: estimatedDelay || 0
    });

    await newTraffic.save();

    // Populate the response
    await newTraffic.populate('route', 'name routeNumber');

    res.status(201).json({
      success: true,
      message: 'Traffic report created successfully',
      data: newTraffic
    });
  } catch (error) {
    console.error('Error creating traffic report:', error);
    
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
      message: 'Error creating traffic report',
      error: error.message
    });
  }
};

// Update traffic report
export const updateTrafficReport = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const traffic = await Traffic.findById(id);
    if (!traffic) {
      return res.status(404).json({
        success: false,
        message: 'Traffic report not found'
      });
    }

    // Only allow certain fields to be updated
    const allowedUpdates = [
      'status', 
      'severity', 
      'description', 
      'estimatedDelay', 
      'affectedBuses',
      'cause'
    ];
    
    const updateData = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateData[key] = updates[key];
      }
    });

    // Update the traffic report
    const updatedTraffic = await Traffic.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('route', 'name routeNumber');

    res.status(200).json({
      success: true,
      message: 'Traffic report updated successfully',
      data: updatedTraffic
    });
  } catch (error) {
    console.error('Error updating traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating traffic report',
      error: error.message
    });
  }
};

// Resolve traffic report
export const resolveTrafficReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution } = req.body;

    const traffic = await Traffic.findById(id);
    if (!traffic) {
      return res.status(404).json({
        success: false,
        message: 'Traffic report not found'
      });
    }

    if (traffic.isResolved) {
      return res.status(400).json({
        success: false,
        message: 'Traffic report is already resolved'
      });
    }

    // Check if user can resolve this traffic report
    // Operators can resolve any report, users can only resolve their own
    const canResolve = 
      !req.user || 
      req.user.role === 'Operator' || 
      req.user.role === 'admin' || 
      traffic.reportedBy?.userId?.toString() === req.user.id.toString();

    if (!canResolve) {
      return res.status(403).json({
        success: false,
        message: 'You can only resolve traffic reports that you created'
      });
    }

    // Update traffic report fields
    traffic.isResolved = true;
    traffic.endTime = new Date();
    traffic.status = 'resolved';
    
    if (resolution) {
      traffic.resolution = resolution;
    }

    if (req.user) {
      traffic.resolvedBy = req.user.id;
      traffic.resolvedAt = new Date();
    }

    await traffic.save();

    res.status(200).json({
      success: true,
      message: 'Traffic report resolved successfully',
      data: {
        id: traffic._id,
        isResolved: traffic.isResolved,
        endTime: traffic.endTime,
        status: traffic.status,
        resolvedAt: traffic.resolvedAt
      }
    });
  } catch (error) {
    console.error('Error resolving traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Error resolving traffic report',
      error: error.message
    });
  }
};

// Verify traffic report (admin/operator only)
export const verifyTrafficReport = async (req, res) => {
  try {
    const { id } = req.params;

    // Check permissions
    if (!req.user || !['admin', 'Operator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only administrators and operators can verify traffic reports'
      });
    }

    const traffic = await Traffic.findById(id);
    if (!traffic) {
      return res.status(404).json({
        success: false,
        message: 'Traffic report not found'
      });
    }

    if (traffic.verified) {
      return res.status(400).json({
        success: false,
        message: 'Traffic report is already verified'
      });
    }

    // Verify the traffic report
    traffic.verified = true;
    traffic.verifiedBy = req.user.id;
    traffic.verifiedAt = new Date();

    await traffic.save();

    res.status(200).json({
      success: true,
      message: 'Traffic report verified successfully',
      data: {
        id: traffic._id,
        verified: traffic.verified,
        verifiedAt: traffic.verifiedAt
      }
    });
  } catch (error) {
    console.error('Error verifying traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying traffic report',
      error: error.message
    });
  }
};

// Get active traffic reports
export const getActiveTraffic = async (req, res) => {
  try {
    const traffic = await Traffic.findActive();

    res.status(200).json({
      success: true,
      data: traffic,
      count: traffic.length
    });
  } catch (error) {
    console.error('Error fetching active traffic:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active traffic',
      error: error.message
    });
  }
};

// Delete traffic report
export const deleteTrafficReport = async (req, res) => {
  try {
    const { id } = req.params;

    // Check permissions - only admin can delete
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can delete traffic reports'
      });
    }

    const traffic = await Traffic.findByIdAndDelete(id);
    if (!traffic) {
      return res.status(404).json({
        success: false,
        message: 'Traffic report not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Traffic report deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting traffic report',
      error: error.message
    });
  }
};