import { Transaction } from './Model/TransactionSchema.js';
import { Card } from './Model/CardSchema.js';
import { User } from './Model/UseScehma.js';
import { Trip } from './Model/TripSchema.js';
import Bus from './Model/BusSchema.js';
import Route from './Model/RouteSchema.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkData() {
  try {
    await mongoose.connect(process.env.DB_CONNECTION_STRING);
    
    console.log('📊 Database Analysis:');
    
    const transactionCount = await Transaction.countDocuments();
    const cardCount = await Card.countDocuments();
    const userCount = await User.countDocuments();
    const busCount = await Bus.countDocuments();
    const routeCount = await Route.countDocuments();
    
    console.log(`\n📋 Counts:`);
    console.log(`- Users: ${userCount}`);
    console.log(`- Cards: ${cardCount}`);
    console.log(`- Transactions: ${transactionCount}`);
    console.log(`- Buses: ${busCount}`);
    console.log(`- Routes: ${routeCount}`);
    
    if (transactionCount > 0) {
      console.log('\n💳 Recent Transactions:');
      const transactions = await Transaction.find()
        .populate('busId', 'busNumber')
        .populate('routeId', 'name')
        .sort({ createdAt: -1 })
        .limit(5);
        
      transactions.forEach(tx => {
        const busInfo = tx.busId ? ` | Bus: ${tx.busId.busNumber}` : '';
        const routeInfo = tx.routeId ? ` | Route: ${tx.routeId.name}` : '';
        console.log(`- ${tx.transactionType}: RWF ${tx.amount} | Status: ${tx.status}${busInfo}${routeInfo}`);
      });
      
      // Count payment transactions specifically
      const paymentCount = await Transaction.countDocuments({ 
        transactionType: 'payment', 
        status: 'completed' 
      });
      console.log(`\n🚌 Completed Trips: ${paymentCount}`);
    }
    
    if (cardCount > 0) {
      console.log('\n💳 Card Balances:');
      const cards = await Card.find()
        .populate('userId', 'fullName email')
        .limit(3);
        
      cards.forEach(card => {
        const userName = card.userId ? card.userId.fullName || card.userId.email : 'Unknown';
        console.log(`- ${userName}: RWF ${card.balance}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

checkData();