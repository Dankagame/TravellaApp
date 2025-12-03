import Route from '../Model/RouteSchema.js';

// Get all routes
export const getAllRoutes = async (req, res) => {
  try {
    const { 
      status, 
      routeType,
      page = 1, 
      limit = 50 
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    if (status) filter.status = status;
    if (routeType) filter.routeType = routeType;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get routes
    const routes = await Route.find(filter)
      .populate('buses', 'busNumber capacity status operatorId')
      .sort({ routeNumber: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Route.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: routes,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching routes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching routes',
      error: error.message
    });
  }
};

// Get route by ID
export const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;

    const route = await Route.findById(id)
      .populate('buses', 'busNumber capacity status operatorId');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.status(200).json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error('Error fetching route:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching route',
      error: error.message
    });
  }
};

// Get route stops
export const getRouteStops = async (req, res) => {
  try {
    const { id } = req.params;

    const route = await Route.findById(id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.status(200).json({
      success: true,
      data: route.stops
    });
  } catch (error) {
    console.error('Error fetching route stops:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching route stops',
      error: error.message
    });
  }
};

// Create new route (admin or operator)
export const createRoute = async (req, res) => {
  try {
    const {
      name,
      routeNumber,
      startPoint,
      endPoint,
      distance,
      estimatedDuration,
      fare,
      stops,
      operatingHours,
      frequency,
      routeType,
      color
    } = req.body;

    console.log('Creating route with data:', req.body);
    console.log('User info:', req.user);

    // Check if user is admin or operator
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'Operator')) {
      return res.status(403).json({
        success: false,
        message: 'Only administrators and operators can create routes'
      });
    }

    // Check for duplicate route number
    const existingRoute = await Route.findOne({ 
      routeNumber: routeNumber.toUpperCase() 
    });

    if (existingRoute) {
      return res.status(400).json({
        success: false,
        message: 'Route number already exists'
      });
    }

    // Validate stops order
    if (stops && stops.length > 0) {
      const orders = stops.map(s => s.order);
      const uniqueOrders = [...new Set(orders)];
      if (orders.length !== uniqueOrders.length) {
        return res.status(400).json({
          success: false,
          message: 'Stop orders must be unique'
        });
      }
    }

    // Create new route
    const newRoute = new Route({
      name,
      routeNumber: routeNumber.toUpperCase(),
      startPoint,
      endPoint,
      distance,
      estimatedDuration,
      fare,
      stops: stops || [],
      operatingHours,
      frequency,
      routeType: routeType || 'urban',
      color,
      // For operator-created routes, set status as pending for admin approval
      status: req.user.role === 'admin' ? 'active' : 'pending'
    });

    await newRoute.save();

    console.log('Route created successfully:', newRoute._id);

    res.status(201).json({
      success: true,
      message: req.user.role === 'admin' 
        ? 'Route created successfully' 
        : 'Route created successfully and is pending admin approval',
      data: newRoute
    });
  } catch (error) {
    console.error('Error creating route:', error);
    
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
      message: 'Error creating route',
      error: error.message
    });
  }
};// Update route (admin only)
export const updateRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if user is admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can update routes'
      });
    }

    // Find the route
    const route = await Route.findById(id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check for duplicate route number if being updated
    if (updates.routeNumber && updates.routeNumber !== route.routeNumber) {
      const existingRoute = await Route.findOne({ 
        routeNumber: updates.routeNumber.toUpperCase(),
        _id: { $ne: id }
      });

      if (existingRoute) {
        return res.status(400).json({
          success: false,
          message: 'Route number already exists'
        });
      }

      updates.routeNumber = updates.routeNumber.toUpperCase();
    }

    // Validate stops order if being updated
    if (updates.stops && updates.stops.length > 0) {
      const orders = updates.stops.map(s => s.order);
      const uniqueOrders = [...new Set(orders)];
      if (orders.length !== uniqueOrders.length) {
        return res.status(400).json({
          success: false,
          message: 'Stop orders must be unique'
        });
      }
    }

    // Update the route
    const updatedRoute = await Route.findByIdAndUpdate(
      id,
      { ...updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Route updated successfully',
      data: updatedRoute
    });
  } catch (error) {
    console.error('Error updating route:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating route',
      error: error.message
    });
  }
};

// Get active routes only
export const getActiveRoutes = async (req, res) => {
  try {
    const routes = await Route.findActive()
      .populate('buses', 'busNumber capacity status');

    res.status(200).json({
      success: true,
      data: routes,
      count: routes.length
    });
  } catch (error) {
    console.error('Error fetching active routes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active routes',
      error: error.message
    });
  }
};

// Delete route (soft delete, admin only)
export const deleteRoute = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can delete routes'
      });
    }

    const route = await Route.findById(id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check if route has active buses
    await route.populate('buses');
    const activeBuses = route.buses.filter(bus => bus.status === 'active');
    
    if (activeBuses.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete route with active buses. Please reassign or deactivate buses first.',
        activeBusCount: activeBuses.length
      });
    }

    // Soft delete
    route.isActive = false;
    route.status = 'inactive';
    await route.save();

    res.status(200).json({
      success: true,
      message: 'Route deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting route:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting route',
      error: error.message
    });
  }
};