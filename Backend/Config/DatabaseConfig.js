import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory path for the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the Backend directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

//Database Connection
const dbConfig = async () => {
    try {
        console.log('Attempting to connect to database...');
        console.log('Connection string exists:', !!process.env.DB_CONNECTION_STRING);
        
        if (!process.env.DB_CONNECTION_STRING) {
            throw new Error('DB_CONNECTION_STRING is not defined in environment variables');
        }
        
        const connectionConfig = await mongoose.connect(process.env.DB_CONNECTION_STRING);
        console.log('Database connected successfully:', connectionConfig.connection.host);
    } catch (error) {
        console.error('Database connection error:', error);
    }
};

export { dbConfig };