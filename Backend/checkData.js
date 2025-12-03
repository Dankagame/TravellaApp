import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { dbConfig } from './Config/DatabaseConfig.js';
import { User } from './Model/UseScehma.js';
import Bus from './Model/BusSchema.js';
import Route from './Model/RouteSchema.js';

dotenv.config();

// Initialize database connection
await dbConfig();

async function checkData() {
  try {
    console.log('Checking existing data...');

    const userCount = await User.countDocuments();
    const busCount = await Bus.countDocuments();
    const routeCount = await Route.countDocuments();

    console.log(`Users: ${userCount}`);
    console.log(`Buses: ${busCount}`);
    console.log(`Routes: ${routeCount}`);

    if (userCount > 0) {
      const users = await User.find().limit(5);
      console.log('Sample users:', users.map(u => ({ id: u._id, name: u.name, role: u.role })));
    }

    if (busCount > 0) {
      const buses = await Bus.find().limit(3);
      console.log('Sample buses:', buses.map(b => ({ id: b._id, number: b.busNumber, operator: b.operatorId })));
    }

    if (routeCount > 0) {
      const routes = await Route.find().limit(3);
      console.log('Sample routes:', routes.map(r => ({ id: r._id, name: r.name, number: r.routeNumber })));
    }

  } catch (error) {
    console.error('Error checking data:', error);
  } finally {
    process.exit(0);
  }
}

checkData();