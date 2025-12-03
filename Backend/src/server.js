import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbConfig } from '../Config/DatabaseConfig.js';
import AuthRoutes from '../Routes/AuthRoutes.js';
import BusRoutes from '../Routes/BusRoutes.js';
import RouteRoutes from '../Routes/RouteRoutes.js';
import TrafficRoutes from '../Routes/TrafficRoutes.js';
import CardRoutes from '../Routes/CardRoutes.js';
import OperatorTransactionRoutes from '../Routes/OperatorTransactionRoutes.js';

dotenv.config();

// Initialize database connection
dbConfig();

const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:8080', 'http://localhost:8081'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('Travella API Server is Running!');
});

// API Routes
app.use('/api/auth', AuthRoutes);
app.use('/api/buses', BusRoutes);
app.use('/api/routes', RouteRoutes);
app.use('/api/traffic', TrafficRoutes);
app.use('/api/cards', CardRoutes);
app.use('/api/operator', OperatorTransactionRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});