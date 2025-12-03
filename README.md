# 🚌 Travella - Smart Transportation Platform

A comprehensive transportation management system with real-time bus tracking, traffic information, digital payments, and route planning.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)

## ✨ Features

### For Passengers
- 🚍 **Real-time Bus Tracking** - Track buses live on interactive maps
- 🗺️ **Traffic Information** - Get real-time traffic updates and alerts
- 💳 **Digital Wallet** - Secure payment system with multiple options
- 🛣️ **Route Planning** - Smart route suggestions with schedules and fares
- 📱 **Mobile Responsive** - Works seamlessly on all devices

### For Operators
- 📊 **Dashboard Analytics** - Comprehensive operational insights
- 🚌 **Fleet Management** - Manage buses, routes, and schedules
- 💰 **Revenue Tracking** - Monitor earnings and transaction history
- 👥 **User Management** - Handle passenger accounts and support
- ⚙️ **Settings & Profile** - Manage company information and preferences

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Shadcn/UI** for component library
- **React Router** for navigation

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcrypt** for password hashing
- **CORS** for cross-origin requests

## 📋 Prerequisites

Before running the application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Git**

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Travella
```

### 2. Install Dependencies

#### Install Backend Dependencies
```bash
cd Backend
npm install
```

#### Install Frontend Dependencies
```bash
cd ../Frontend
npm install
```

## ▶️ Running the Application

### 🎯 Quick Start (Both Frontend & Backend)

You can run both services simultaneously:

#### Terminal 1 - Backend Server
```bash
cd Backend
npm start
# or for development with auto-reload
npm run dev
```

#### Terminal 2 - Frontend Development Server
```bash
cd Frontend
npm run dev
```

### 🔧 Individual Setup

#### Backend Server

1. **Navigate to Backend directory:**
```bash
cd Backend
```

2. **Set up environment variables:**
Create a `.env` file in the Backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/travella
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

3. **Start the server:**
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

#### Frontend Application

1. **Navigate to Frontend directory:**
```bash
cd Frontend
```

2. **Set up environment variables (optional):**
Create a `.env` file in the Frontend directory:
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=Travella
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Build for production:**
```bash
npm run build
```

5. **Preview production build:**
```bash
npm run preview
```

The frontend application will run on `http://localhost:5173`

## 📁 Project Structure

```
Travella/
├── README.md
├── package.json
├── Backend/
│   ├── package.json
│   ├── src/
│   │   └── server.js
│   ├── Config/
│   │   ├── DatabaseConfig.js
│   │   └── MiddleWare.js
│   ├── Controller/
│   │   ├── AuthController.js
│   │   ├── BusController.js
│   │   ├── CardController.js
│   │   └── ...
│   ├── Model/
│   │   ├── BusSchema.js
│   │   ├── CardSchema.js
│   │   ├── UserSchema.js
│   │   └── ...
│   └── Routes/
│       ├── AuthRoutes.js
│       ├── BusRoutes.js
│       └── ...
└── Frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── layout/
    │   │   └── maps/
    │   ├── pages/
    │   │   ├── operator/
    │   │   ├── passenger/
    │   │   └── ...
    │   ├── hooks/
    │   ├── lib/
    │   └── assets/
    └── public/
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Bus Management
- `GET /api/buses` - Get all buses
- `POST /api/buses` - Create new bus
- `GET /api/buses/:id` - Get bus by ID
- `PUT /api/buses/:id` - Update bus
- `DELETE /api/buses/:id` - Delete bus

### Routes
- `GET /api/routes` - Get all routes
- `POST /api/routes` - Create new route
- `GET /api/routes/:id` - Get route details

### Traffic
- `GET /api/traffic` - Get traffic information
- `POST /api/traffic` - Report traffic incident

### Transactions
- `GET /api/transactions` - Get transaction history
- `POST /api/transactions` - Create new transaction

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/travella
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
NODE_ENV=development
BCRYPT_SALT_ROUNDS=12
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=Travella
VITE_MAP_API_KEY=your_map_api_key
```

## 🚀 Deployment

### Frontend Deployment
```bash
cd Frontend
npm run build
# Deploy the 'dist' folder to your hosting service
```

### Backend Deployment
```bash
cd Backend
# Set NODE_ENV=production
# Configure production MongoDB URI
# Deploy to your server (Heroku, Vercel, etc.)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Available Scripts

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   # Kill process on port 5000 (Backend)
   npx kill-port 5000
   
   # Kill process on port 5173 (Frontend)
   npx kill-port 5173
   ```

2. **MongoDB connection issues:**
   - Ensure MongoDB is running locally
   - Check your `MONGODB_URI` in the `.env` file
   - Verify network connectivity for MongoDB Atlas

3. **CORS errors:**
   - Ensure backend CORS is configured correctly
   - Check that frontend is making requests to the correct backend URL

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Happy Coding! 🚀**