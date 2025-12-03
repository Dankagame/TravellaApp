import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Route from './Model/RouteSchema.js';

// Load environment variables
dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_CONNECTION_STRING);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Rwanda routes data with proper coordinates
const rwandaRoutes = [
  {
    name: 'City Center - Kimisagara',
    routeNumber: 'R001',
    startPoint: 'City Center (Downtown)',
    endPoint: 'Kimisagara',
    distance: 8.5,
    estimatedDuration: 25,
    fare: 250,
    stops: [
      {
        name: 'City Center Bus Station',
        order: 1,
        location: { latitude: -1.9441, longitude: 30.0619 },
        estimatedArrival: 0
      },
      {
        name: 'Union Trade Center',
        order: 2,
        location: { latitude: -1.9456, longitude: 30.0601 },
        estimatedArrival: 5
      },
      {
        name: 'Kigali Heights',
        order: 3,
        location: { latitude: -1.9501, longitude: 30.0578 },
        estimatedArrival: 10
      },
      {
        name: 'Nyamirambo',
        order: 4,
        location: { latitude: -1.9589, longitude: 30.0512 },
        estimatedArrival: 18
      },
      {
        name: 'Kimisagara Terminal',
        order: 5,
        location: { latitude: -1.9612, longitude: 30.0489 },
        estimatedArrival: 25
      }
    ],
    operatingHours: {
      start: '05:30',
      end: '22:00'
    },
    frequency: 15,
    status: 'active',
    routeType: 'urban',
    color: '#3B82F6'
  },
  {
    name: 'Remera - Nyabugogo',
    routeNumber: 'R002',
    startPoint: 'Remera',
    endPoint: 'Nyabugogo',
    distance: 12.3,
    estimatedDuration: 35,
    fare: 300,
    stops: [
      {
        name: 'Remera Taxi Park',
        order: 1,
        location: { latitude: -1.9364, longitude: 30.1056 },
        estimatedArrival: 0
      },
      {
        name: 'Kisimenti',
        order: 2,
        location: { latitude: -1.9401, longitude: 30.0987 },
        estimatedArrival: 8
      },
      {
        name: 'Kacyiru',
        order: 3,
        location: { latitude: -1.9456, longitude: 30.0889 },
        estimatedArrival: 15
      },
      {
        name: 'Kimihurura',
        order: 4,
        location: { latitude: -1.9512, longitude: 30.0756 },
        estimatedArrival: 22
      },
      {
        name: 'City Center',
        order: 5,
        location: { latitude: -1.9441, longitude: 30.0619 },
        estimatedArrival: 28
      },
      {
        name: 'Nyabugogo Bus Station',
        order: 6,
        location: { latitude: -1.9378, longitude: 30.0445 },
        estimatedArrival: 35
      }
    ],
    operatingHours: {
      start: '05:00',
      end: '23:00'
    },
    frequency: 12,
    status: 'active',
    routeType: 'urban',
    color: '#10B981'
  },
  {
    name: 'Gikondo - Kicukiro',
    routeNumber: 'R003',
    startPoint: 'Gikondo',
    endPoint: 'Kicukiro Center',
    distance: 6.7,
    estimatedDuration: 20,
    fare: 200,
    stops: [
      {
        name: 'Gikondo Market',
        order: 1,
        location: { latitude: -1.9734, longitude: 30.0612 },
        estimatedArrival: 0
      },
      {
        name: 'Sonatube',
        order: 2,
        location: { latitude: -1.9698, longitude: 30.0678 },
        estimatedArrival: 6
      },
      {
        name: 'Niboye',
        order: 3,
        location: { latitude: -1.9634, longitude: 30.0789 },
        estimatedArrival: 12
      },
      {
        name: 'Kicukiro Center',
        order: 4,
        location: { latitude: -1.9567, longitude: 30.0867 },
        estimatedArrival: 20
      }
    ],
    operatingHours: {
      start: '06:00',
      end: '21:30'
    },
    frequency: 20,
    status: 'active',
    routeType: 'suburban',
    color: '#F59E0B'
  },
  {
    name: 'Kanombe - City Center',
    routeNumber: 'R004',
    startPoint: 'Kanombe Airport',
    endPoint: 'City Center',
    distance: 15.2,
    estimatedDuration: 45,
    fare: 400,
    stops: [
      {
        name: 'Kanombe Airport',
        order: 1,
        location: { latitude: -1.9686, longitude: 30.1395 },
        estimatedArrival: 0
      },
      {
        name: 'Kanombe Center',
        order: 2,
        location: { latitude: -1.9654, longitude: 30.1234 },
        estimatedArrival: 10
      },
      {
        name: 'Gahanga',
        order: 3,
        location: { latitude: -1.9598, longitude: 30.1089 },
        estimatedArrival: 20
      },
      {
        name: 'Kicukiro',
        order: 4,
        location: { latitude: -1.9567, longitude: 30.0867 },
        estimatedArrival: 30
      },
      {
        name: 'Gikondo',
        order: 5,
        location: { latitude: -1.9734, longitude: 30.0612 },
        estimatedArrival: 38
      },
      {
        name: 'City Center',
        order: 6,
        location: { latitude: -1.9441, longitude: 30.0619 },
        estimatedArrival: 45
      }
    ],
    operatingHours: {
      start: '05:30',
      end: '22:30'
    },
    frequency: 25,
    status: 'active',
    routeType: 'express',
    color: '#EF4444'
  },
  {
    name: 'Gasabo - Nyarutarama',
    routeNumber: 'R005',
    startPoint: 'Gasabo',
    endPoint: 'Nyarutarama',
    distance: 9.8,
    estimatedDuration: 30,
    fare: 350,
    stops: [
      {
        name: 'Gasabo District Office',
        order: 1,
        location: { latitude: -1.9189, longitude: 30.0876 },
        estimatedArrival: 0
      },
      {
        name: 'Kibagabaga',
        order: 2,
        location: { latitude: -1.9234, longitude: 30.0945 },
        estimatedArrival: 8
      },
      {
        name: 'Kacyiru',
        order: 3,
        location: { latitude: -1.9456, longitude: 30.0889 },
        estimatedArrival: 15
      },
      {
        name: 'Kimihurura',
        order: 4,
        location: { latitude: -1.9512, longitude: 30.0756 },
        estimatedArrival: 22
      },
      {
        name: 'Nyarutarama',
        order: 5,
        location: { latitude: -1.9345, longitude: 30.0934 },
        estimatedArrival: 30
      }
    ],
    operatingHours: {
      start: '06:00',
      end: '21:00'
    },
    frequency: 18,
    status: 'active',
    routeType: 'urban',
    color: '#8B5CF6'
  },
  {
    name: 'Kigali - Huye',
    routeNumber: 'R006',
    startPoint: 'Nyabugogo',
    endPoint: 'Huye',
    distance: 135,
    estimatedDuration: 180,
    fare: 2500,
    stops: [
      {
        name: 'Nyabugogo Bus Station',
        order: 1,
        location: { latitude: -1.9378, longitude: 30.0445 },
        estimatedArrival: 0
      },
      {
        name: 'Muhanga',
        order: 2,
        location: { latitude: -2.0837, longitude: 29.7418 },
        estimatedArrival: 60
      },
      {
        name: 'Kamonyi',
        order: 3,
        location: { latitude: -2.0619, longitude: 29.8173 },
        estimatedArrival: 90
      },
      {
        name: 'Huye',
        order: 4,
        location: { latitude: -2.5967, longitude: 29.7389 },
        estimatedArrival: 180
      }
    ],
    operatingHours: {
      start: '06:00',
      end: '18:00'
    },
    frequency: 60,
    status: 'active',
    routeType: 'intercity',
    color: '#DC2626'
  }
];

const addRoutes = async () => {
  try {
    await connectDB();
    
    console.log('🚀 Adding routes to database...');
    
    // Check if routes already exist
    const existingRoutes = await Route.find({});
    console.log(`📊 Found ${existingRoutes.length} existing routes`);
    
    if (existingRoutes.length === 0) {
      // Add new routes
      const createdRoutes = await Route.insertMany(rwandaRoutes);
      console.log(`✅ Successfully added ${createdRoutes.length} routes`);
    } else {
      // Update or add missing routes
      let addedCount = 0;
      for (const routeData of rwandaRoutes) {
        const existing = await Route.findOne({ routeNumber: routeData.routeNumber });
        if (!existing) {
          await Route.create(routeData);
          addedCount++;
          console.log(`➕ Added route: ${routeData.routeNumber} - ${routeData.name}`);
        } else {
          console.log(`⏭️  Route ${routeData.routeNumber} already exists`);
        }
      }
      console.log(`✅ Added ${addedCount} new routes`);
    }
    
    // Display all routes
    const allRoutes = await Route.find({}).select('routeNumber name startPoint endPoint fare status');
    console.log('\n📋 Current routes in database:');
    allRoutes.forEach(route => {
      console.log(`   ${route.routeNumber}: ${route.name} (${route.startPoint} → ${route.endPoint}) - ${route.fare} RWF`);
    });
    
  } catch (error) {
    console.error('❌ Error adding routes:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

addRoutes();