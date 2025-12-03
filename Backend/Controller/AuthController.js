import { User } from "../Model/UseScehma.js";
import { Card } from "../Model/CardSchema.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { Operator } from "../Model/OperatorChema.js";

// Generate unique card number
const generateCardNumber = () => {
    const prefix = '4200'; // Custom prefix for TapGo cards
    const randomDigits = crypto.randomBytes(6).toString('hex').slice(0, 12);
    return prefix + randomDigits;
};

// Helper function to create card for new user
const createCardForUser = async (userId) => {
    try {
        // Generate unique card number
        let cardNumber;
        let isUnique = false;
        
        while (!isUnique) {
            cardNumber = generateCardNumber();
            const existingCardNumber = await Card.findOne({ cardNumber });
            if (!existingCardNumber) {
                isUnique = true;
            }
        }

        // Create new card
        const newCard = new Card({
            userId,
            cardNumber,
            cardType: 'standard',
            balance: 0,
            status: 'active'
        });

        await newCard.save();
        return newCard;
    } catch (error) {
        console.error('Error creating card for user:', error);
        throw error;
    }
};


// Method to login user (both regular and operator)
export const loginUserAndOperator = async (email, password) => {
    try {
        // Validate required fields
        if (!email || !password) {
            throw new Error('Email and password are required');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error('Please provide a valid email address');
        }

        let user = null;
        let userType = null;
        let additionalData = {};

        // First try to find in User collection (regular users)
        const regularUser = await User.findOne({ email: email.toLowerCase() });
        if (regularUser) {
            user = regularUser;
            userType = 'user';
        } else {
            // If not found in User collection, try Operator collection
            const operator = await Operator.findOne({ email: email.toLowerCase() });
            if (operator) {
                user = operator;
                userType = 'operator';
                additionalData = {
                    companyName: operator.companyName,
                    phone: operator.phone,
                    isVerified: operator.isVerified
                };
            }
        }

        if (!user) {
            throw new Error('Invalid email or password');
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user._id,
                email: user.email,
                role: user.Role || 'user',
                userType: userType
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Prepare response data (exclude password)
        const responseData = {
            user: {
                id: user._id,
                name: user.fullName || user.companyName,
                email: user.email,
                role: user.Role || 'user',
                userType: userType,
                createdAt: user.createdAt,
                ...additionalData
            },
            token: token
        };

        // Update last login for operators
        if (userType === 'operator') {
            user.lastLogin = new Date();
            await user.save();
        }

        return {
            success: true,
            message: `${userType === 'operator' ? 'Operator' : 'User'} logged in successfully`,
            data: responseData
        };

    } catch (error) {
        console.log("Error in user login:", error);
        throw {
            success: false,
            message: error.message || 'Login failed',
            error: error.message
        };
    }
}



// Method to register regular user only
export const registerRegularUser = async (userData) => {
    try {
        const { fullName, name, email, password } = userData;

        // Accept both fullName and name for backward compatibility
        const userName = fullName || name;

        // Validate required fields
        if (!userName || !email || !password) {
            throw new Error('Full name, email, and password are required');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error('Please provide a valid email address');
        }

        // Validate password strength
        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        // Hash the password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new regular user
        const newUser = new User({
            fullName: userName.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            Role: 'user' // Force regular user role
        });

        // Save user to database
        const savedUser = await newUser.save();

        // Automatically create a TapGo card for the new user
        let cardData = null;
        try {
            const newCard = await createCardForUser(savedUser._id);
            
            // Update user with card reference
            await User.findByIdAndUpdate(savedUser._id, {
                cardId: newCard._id,
                tapGoCardNumber: newCard.cardNumber
            });
            
            cardData = {
                cardId: newCard._id,
                cardNumber: newCard.cardNumber,
                cardType: newCard.cardType,
                balance: newCard.balance,
                status: newCard.status
            };
        } catch (cardError) {
            console.warn('Failed to create card for user, but user registration successful:', cardError.message);
            // Continue with registration even if card creation fails
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: savedUser._id,
                email: savedUser.email,
                role: savedUser.Role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Prepare response data (exclude password)
        const responseData = {
            user: {
                id: savedUser._id,
                fullName: savedUser.fullName,
                email: savedUser.email,
                role: savedUser.Role,
                createdAt: savedUser.createdAt,
                cardDetails: cardData // Include card information
            },
            token: token
        };

        return {
            success: true,
            message: cardData ? 
                'Regular user registered successfully with TapGo card created' : 
                'Regular user registered successfully (card creation pending)',
            data: responseData
        };

    } catch (error) {
        console.log("Error in registering regular user:", error);
        throw {
            success: false,
            message: error.message || 'Registration failed',
            error: error.message
        };
    }
};

// Method to register operator
export const registerOperator = async (userData) => {
    try {
        const { companyName, email, password, phone } = userData;

        // Validate required fields
        if (!companyName || !email || !password || !phone) {
            throw new Error('All fields are required for operator registration');
        }

        // Check if operator already exists
        const existingOperator = await Operator.findOne({ email: email.toLowerCase() });
        if (existingOperator) {
            throw new Error('Operator with this email already exists');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error('Please provide a valid email address');
        }

        // Validate password strength
        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        // Validate phone format (Rwanda format)
        const phoneRegex = /^(\+250|0)?[7][0-9]{8}$/;
        if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
            throw new Error('Please provide a valid Rwanda phone number');
        }

        // Hash the password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new operator
        const newOperator = new Operator({
            companyName: companyName.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            password: hashedPassword,
            Role: 'Operator'
        });

        // Save operator to database
        const savedOperator = await newOperator.save();

        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: savedOperator._id,
                email: savedOperator.email,
                role: savedOperator.Role,
                userType: 'operator'
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Prepare response data (exclude password)
        const responseData = {
            user: {
                id: savedOperator._id,
                name: savedOperator.companyName,
                email: savedOperator.email,
                role: savedOperator.Role,
                userType: 'operator',
                createdAt: savedOperator.createdAt,
                operatorDetails: {
                    companyName: savedOperator.companyName,
                    phone: savedOperator.phone,
                    operatorId: savedOperator._id
                }
            },
            token: token
        };

        return {
            success: true,
            message: 'Operator registered successfully',
            data: responseData
        };

    } catch (error) {
        console.log("Error in registering operator:", error);
        throw {
            success: false,
            message: error.message || 'Operator registration failed',
            error: error.message
        };
    }
};


// methods for getting  user  Profile from  token 
export const getRegularUserProfileFromToken = async (token) => {
    try {
        // Validate token presence
        if (!token) {
            throw new Error('Token is required');
        }

        // Verify and decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find user by ID from token
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            throw new Error('User not found');
        }

        // Check if user is a regular user (not operator)
        if (user.Role !== 'user') {
            throw new Error('Access denied. Regular users only.');
        }

        // Prepare user profile data
        const userProfile = {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.Role,
            createdAt: user.createdAt
        };

        return {
            success: true,
            message: 'User profile retrieved successfully',
            data: {
                user: userProfile,
                tokenInfo: {
                    issuedAt: new Date(decoded.iat * 1000),
                    expiresAt: new Date(decoded.exp * 1000),
                    isValid: decoded.exp > Date.now() / 1000
                }
            }
        };

    } catch (error) {
        console.log("Error in getting user profile from token:", error);
        
        // Handle JWT specific errors
        if (error.name === 'JsonWebTokenError') {
            throw {
                success: false,
                message: 'Invalid token',
                error: 'Token is malformed or invalid'
            };
        }
        
        if (error.name === 'TokenExpiredError') {
            throw {
                success: false,
                message: 'Token has expired',
                error: 'Please login again'
            };
        }

        throw {
            success: false,
            message: error.message || 'Failed to get user profile',
            error: error.message
        };
    }
}

// Method to get operator profile from token
export const getOperatorProfileFromToken = async (token) => {
    try {
        // Validate token presence
        if (!token) {
            throw new Error('Token is required');
        }

        // Verify and decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find operator directly in the Operator collection using userId from token
        const operator = await Operator.findById(decoded.userId).select('-password');
        
        if (!operator) {
            throw new Error('Operator not found');
        }

        // Prepare operator profile data
        const operatorProfile = {
            id: operator._id,
            name: operator.companyName,
            email: operator.email,
            role: operator.Role,
            userType: 'operator',
            createdAt: operator.createdAt,
            operatorDetails: {
                companyName: operator.companyName,
                phone: operator.phone,
                operatorId: operator._id,
                isVerified: operator.isVerified || false
            }
        };

        return {
            success: true,
            message: 'Operator profile retrieved successfully',
            data: {
                user: operatorProfile,
                tokenInfo: {
                    issuedAt: new Date(decoded.iat * 1000),
                    expiresAt: new Date(decoded.exp * 1000),
                    isValid: decoded.exp > Date.now() / 1000
                }
            }
        };

    } catch (error) {
        console.log("Error in getting operator profile from token:", error);
        
        // Handle JWT specific errors
        if (error.name === 'JsonWebTokenError') {
            throw {
                success: false,
                message: 'Invalid token',
                error: 'Token is malformed or invalid'
            };
        }
        
        if (error.name === 'TokenExpiredError') {
            throw {
                success: false,
                message: 'Token has expired',
                error: 'Please login again'
            };
        }

        throw {
            success: false,
            message: error.message || 'Failed to get operator profile',
            error: error.message
        };
    }
}   


// Method for updating regular user profile 
export const updateRegularUserProfile = async (userToken, updateData) => {
    try {
        // Validate token presence
        if (!userToken) {
            throw new Error('Token is required');
        }

        // Validate update data
        if (!updateData || Object.keys(updateData).length === 0) {
            throw new Error('Update data is required');
        }

        // Verify and decode the token
        const decoded = jwt.verify(userToken, process.env.JWT_SECRET);
        
        // Find user by ID from token
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            throw new Error('User not found');
        }

        // Check if user is a regular user (not operator)
        if (user.Role !== 'user') {
            throw new Error('Access denied. Regular users only.');
        }

        // Define allowed fields for update
        const allowedFields = ['fullName', 'email', 'password'];
        const updateFields = {};

        // Validate and prepare update fields
        for (const field in updateData) {
            if (allowedFields.includes(field)) {
                updateFields[field] = updateData[field];
            } else {
                throw new Error(`Field '${field}' is not allowed to be updated`);
            }
        }

        // Validate fullName if provided
        if (updateFields.fullName !== undefined) {
            if (!updateFields.fullName || updateFields.fullName.trim().length === 0) {
                throw new Error('Full name cannot be empty');
            }
            updateFields.fullName = updateFields.fullName.trim();
        }

        // Validate email if provided
        if (updateFields.email !== undefined) {
            if (!updateFields.email) {
                throw new Error('Email cannot be empty');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(updateFields.email)) {
                throw new Error('Please provide a valid email address');
            }

            updateFields.email = updateFields.email.toLowerCase().trim();

            // Check if new email already exists (excluding current user)
            const existingUser = await User.findOne({ 
                email: updateFields.email, 
                _id: { $ne: decoded.userId } 
            });
            
            if (existingUser) {
                throw new Error('Email already exists. Please use a different email.');
            }
        }

        // Handle password update if provided
        if (updateFields.password !== undefined) {
            if (!updateFields.password) {
                throw new Error('Password cannot be empty');
            }

            // Validate password strength
            if (updateFields.password.length < 6) {
                throw new Error('Password must be at least 6 characters long');
            }

            // Hash the new password
            const saltRounds = 12;
            updateFields.password = await bcrypt.hash(updateFields.password, saltRounds);
        }

        // Update user in database
        const updatedUser = await User.findByIdAndUpdate(
            decoded.userId,
            updateFields,
            { 
                new: true, 
                runValidators: true 
            }
        ).select('-password');

        if (!updatedUser) {
            throw new Error('Failed to update user profile');
        }

        // Prepare response data
        const responseData = {
            user: {
                id: updatedUser._id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.Role,
                createdAt: updatedUser.createdAt,
                updatedAt: new Date()
            },
            updatedFields: Object.keys(updateFields).filter(field => field !== 'password')
        };

        // Add password update confirmation if password was changed
        if (updateFields.password) {
            responseData.updatedFields.push('password');
        }

        return {
            success: true,
            message: 'User profile updated successfully',
            data: responseData
        };

    } catch (error) {
        console.log("Error in updating regular user profile:", error);
        
        // Handle JWT specific errors
        if (error.name === 'JsonWebTokenError') {
            throw {
                success: false,
                message: 'Invalid token',
                error: 'Token is malformed or invalid'
            };
        }
        
        if (error.name === 'TokenExpiredError') {
            throw {
                success: false,
                message: 'Token has expired',
                error: 'Please login again'
            };
        }

        throw {
            success: false,
            message: error.message || 'Failed to update user profile',
            error: error.message
        };
    }
}


// ...existing code...

// Method for updating operator profile
export const updateOperatorProfile = async (userToken, updateData) => {
    try {
        // Validate token presence
        if (!userToken) {
            throw new Error('Token is required');
        }

        // Validate update data
        if (!updateData || Object.keys(updateData).length === 0) {
            throw new Error('Update data is required');
        }

        // Verify and decode the token
        const decoded = jwt.verify(userToken, process.env.JWT_SECRET);
        
        // Find operator by ID from token
        const operator = await Operator.findById(decoded.userId);
        
        if (!operator) {
            throw new Error('Operator not found');
        }

        // Define allowed fields for update
        const allowedOperatorFields = ['companyName', 'email', 'phone', 'password'];
        
        const operatorUpdateFields = {};

        // Validate and prepare update fields
        for (const field in updateData) {
            if (allowedOperatorFields.includes(field)) {
                operatorUpdateFields[field] = updateData[field];
            } else {
                throw new Error(`Field '${field}' is not allowed to be updated`);
            }
        }

        // Validate companyName if provided
        if (operatorUpdateFields.companyName !== undefined) {
            if (!operatorUpdateFields.companyName || operatorUpdateFields.companyName.trim().length === 0) {
                throw new Error('Company name cannot be empty');
            }
            operatorUpdateFields.companyName = operatorUpdateFields.companyName.trim();
        }

        // Validate email if provided
        if (operatorUpdateFields.email !== undefined) {
            if (!operatorUpdateFields.email) {
                throw new Error('Email cannot be empty');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(operatorUpdateFields.email)) {
                throw new Error('Please provide a valid email address');
            }

            operatorUpdateFields.email = operatorUpdateFields.email.toLowerCase().trim();

            // Check if new email already exists (excluding current operator)
            const existingOperator = await Operator.findOne({ 
                email: operatorUpdateFields.email, 
                _id: { $ne: decoded.userId } 
            });
            
            if (existingOperator) {
                throw new Error('Email already exists. Please use a different email.');
            }
        }

        // Validate phone if provided
        if (operatorUpdateFields.phone !== undefined) {
            if (!operatorUpdateFields.phone || operatorUpdateFields.phone.trim().length === 0) {
                throw new Error('Phone number cannot be empty');
            }
            
            // Validate phone format (Rwanda format)
            const phoneRegex = /^(\+250|0)?[7][0-9]{8}$/;
            if (!phoneRegex.test(operatorUpdateFields.phone.replace(/\s/g, ''))) {
                throw new Error('Please provide a valid Rwanda phone number');
            }
            
            operatorUpdateFields.phone = operatorUpdateFields.phone.trim();
        }

        // Handle password update if provided
        if (operatorUpdateFields.password !== undefined) {
            if (!operatorUpdateFields.password) {
                throw new Error('Password cannot be empty');
            }

            // Validate password strength
            if (operatorUpdateFields.password.length < 6) {
                throw new Error('Password must be at least 6 characters long');
            }

            // Hash the new password
            const saltRounds = 12;
            operatorUpdateFields.password = await bcrypt.hash(operatorUpdateFields.password, saltRounds);
        }

        // Update operator in database
        const updatedOperator = await Operator.findByIdAndUpdate(
            decoded.userId,
            operatorUpdateFields,
            { 
                new: true, 
                runValidators: true 
            }
        ).select('-password');

        if (!updatedOperator) {
            throw new Error('Failed to update operator profile');
        }

        // Prepare response data
        const responseData = {
            user: {
                id: updatedOperator._id,
                name: updatedOperator.companyName,
                email: updatedOperator.email,
                role: updatedOperator.Role,
                userType: 'operator',
                createdAt: updatedOperator.createdAt,
                updatedAt: new Date(),
                operatorDetails: {
                    companyName: updatedOperator.companyName,
                    phone: updatedOperator.phone,
                    operatorId: updatedOperator._id
                }
            },
            updatedFields: Object.keys(operatorUpdateFields).filter(field => field !== 'password')
        };

        // Add password update confirmation if password was changed
        if (operatorUpdateFields.password) {
            responseData.updatedFields.push('password');
        }

        return {
            success: true,
            message: 'Operator profile updated successfully',
            data: responseData
        };

    } catch (error) {
        console.log("Error in updating operator profile:", error);
        
        // Handle JWT specific errors
        if (error.name === 'JsonWebTokenError') {
            throw {
                success: false,
                message: 'Invalid token',
                error: 'Token is malformed or invalid'
            };
        }
        
        if (error.name === 'TokenExpiredError') {
            throw {
                success: false,
                message: 'Token has expired',
                error: 'Please login again'
            };
        }

        throw {
            success: false,
            message: error.message || 'Failed to update operator profile',
            error: error.message
        };
    }
}

// Route handler wrappers for Express routes
export const loginUserAndOperatorRoute = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await loginUserAndOperator(email, password);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const registerRegularUserRoute = async (req, res) => {
    try {
        const result = await registerRegularUser(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const registerOperatorRoute = async (req, res) => {
    try {
        const result = await registerOperator(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const getRegularUserProfileRoute = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await getRegularUserProfileFromToken(token);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const getOperatorProfileRoute = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await getOperatorProfileFromToken(token);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const updateRegularUserProfileRoute = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await updateRegularUserProfile(token, req.body);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};

export const updateOperatorProfileRoute = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await updateOperatorProfile(token, req.body);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json(error);
    }
};