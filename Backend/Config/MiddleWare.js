import jwt from 'jsonwebtoken';
import { User } from '../Model/UseScehma.js';
import { Operator } from '../Model/OperatorChema.js';

// Comprehensive user verification middleware
const verifyUserToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];

        jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ 
                    success: false,
                    message: 'Token is not valid',
                    error: err.message 
                });
            }

            try {
                // Get complete user data from database
                const user = await User.findById(decoded.userId).select('-password');
                
                if (!user) {
                    return res.status(401).json({ 
                        success: false,
                        message: 'User not found' 
                    });
                }

                // Basic user info from token and database
                req.user = {
                    id: user._id,
                    userId: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.Role,
                    createdAt: user.createdAt
                };

                // If user is an operator, get operator details
                if (user.Role === 'Operator') {
                    const operatorDetails = await Operator.findOne({ userId: user._id });
                    
                    if (operatorDetails) {
                        req.user.operatorDetails = {
                            companyName: operatorDetails.companyName,
                            phoneNumber: operatorDetails.phoneNumber,
                            operatorId: operatorDetails._id
                        };
                    }
                }

                // Add token info for reference
                req.tokenInfo = {
                    issuedAt: decoded.iat,
                    expiresAt: decoded.exp,
                    tokenUserId: decoded.userId
                };

                next();
            } catch (error) {
                return res.status(500).json({ 
                    success: false,
                    message: 'Server error during authentication',
                    error: error.message 
                });
            }
        });
    } else {
        return res.status(401).json({ 
            success: false,
            message: 'No token provided, authorization denied' 
        });
    }
};

// Middleware specifically for regular users only
const verifyRegularUserToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];

        jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ 
                    success: false,
                    message: 'Token is not valid' 
                });
            }

            try {
                const user = await User.findById(decoded.userId).select('-password');
                
                if (!user) {
                    return res.status(401).json({ 
                        success: false,
                        message: 'User not found' 
                    });
                }

                // Check if user has 'user' role
                if (user.Role !== 'user') {
                    return res.status(403).json({ 
                        success: false,
                        message: 'Access denied. Regular users only.' 
                    });
                }

                // Complete user info for regular users
                req.user = {
                    id: user._id,
                    userId: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.Role,
                    createdAt: user.createdAt
                };

                req.tokenInfo = {
                    issuedAt: decoded.iat,
                    expiresAt: decoded.exp,
                    tokenUserId: decoded.userId
                };

                next();
            } catch (error) {
                return res.status(500).json({ 
                    success: false,
                    message: 'Server error during authentication' 
                });
            }
        });
    } else {
        return res.status(401).json({ 
            success: false,
            message: 'No token provided, authorization denied' 
        });
    }
};

// Middleware specifically for operators only
const verifyOperatorToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];

        jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ 
                    success: false,
                    message: 'Token is not valid',
                    error: err.message 
                });
            }

            try {
                // Find operator directly in the Operator collection
                const operator = await Operator.findById(decoded.userId).select('-password');
                
                if (!operator) {
                    return res.status(401).json({ 
                        success: false,
                        message: 'Operator not found' 
                    });
                }

                // Complete operator info
                req.user = {
                    id: operator._id,
                    userId: operator._id,
                    name: operator.companyName,
                    email: operator.email,
                    role: operator.Role,
                    userType: 'operator',
                    createdAt: operator.createdAt,
                    operatorDetails: {
                        companyName: operator.companyName,
                        phone: operator.phone,
                        operatorId: operator._id
                    }
                };

                req.tokenInfo = {
                    issuedAt: decoded.iat,
                    expiresAt: decoded.exp,
                    tokenUserId: decoded.userId
                };

                next();
            } catch (error) {
                return res.status(500).json({ 
                    success: false,
                    message: 'Server error during authentication' 
                });
            }
        });
    } else {
        return res.status(401).json({ 
            success: false,
            message: 'No token provided, authorization denied' 
        });
    }
};

// For backward compatibility, also export as authenticateToken
const authenticateToken = verifyUserToken;

export { 
    verifyUserToken,
    verifyRegularUserToken, 
    verifyOperatorToken,
    authenticateToken
};