import mongoose from 'mongoose';
import { User } from './Model/UseScehma.js';
import { Card } from './Model/CardSchema.js';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

// Generate unique card number
const generateCardNumber = () => {
    const prefix = '4200'; // Custom prefix for TapGo cards
    const randomDigits = crypto.randomBytes(6).toString('hex').slice(0, 12);
    return prefix + randomDigits;
};

const fixUserCardConnections = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.DB_CONNECTION_STRING);
        console.log('Connected to MongoDB');

        // Find all users who don't have a cardId set
        const usersWithoutCards = await User.find({ 
            $or: [
                { cardId: null },
                { cardId: { $exists: false } }
            ]
        });

        console.log(`Found ${usersWithoutCards.length} users without linked cards`);

        for (const user of usersWithoutCards) {
            console.log(`Processing user: ${user.fullName} (${user.email})`);
            
            // Check if this user already has a card in the Card collection
            let card = await Card.findOne({ userId: user._id });
            
            if (card) {
                // Card exists, just need to link it to the user
                console.log(`  Found existing card: ${card.cardNumber}`);
                await User.findByIdAndUpdate(user._id, {
                    cardId: card._id,
                    tapGoCardNumber: card.cardNumber
                });
                console.log(`  Linked card to user`);
            } else {
                // No card exists, create one
                let cardNumber;
                let isUnique = false;
                
                while (!isUnique) {
                    cardNumber = generateCardNumber();
                    const existingCardNumber = await Card.findOne({ cardNumber });
                    if (!existingCardNumber) {
                        isUnique = true;
                    }
                }

                const newCard = new Card({
                    userId: user._id,
                    cardNumber,
                    cardType: 'standard',
                    balance: 0,
                    status: 'active'
                });

                await newCard.save();
                console.log(`  Created new card: ${cardNumber}`);

                // Update user with card reference
                await User.findByIdAndUpdate(user._id, {
                    cardId: newCard._id,
                    tapGoCardNumber: cardNumber
                });
                console.log(`  Linked new card to user`);
            }
        }

        console.log('\nMigration completed successfully!');
        
        // Verify results
        const updatedUsers = await User.find({}).populate('cardId');
        console.log(`\nVerification: ${updatedUsers.length} total users`);
        
        for (const user of updatedUsers) {
            console.log(`${user.fullName}: Card ${user.tapGoCardNumber} (Balance: ${user.cardId?.balance || 0})`);
        }
        
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
        process.exit(0);
    }
};

fixUserCardConnections();