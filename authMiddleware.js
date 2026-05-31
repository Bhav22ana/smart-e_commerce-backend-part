const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    let token;

    // Check if the request contains a Bearer token in the Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extract the token string out of the header
            token = req.headers.authorization.split(' ')[1];

            // Verify the token signature using our secret key
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_123');

            // Find the user belonging to this token and attach them to the request object
            req.user = await User.findById(decoded.id).select('-password');

            // Pass execution onto our controller function
            return next();
        } catch (error) {
            return res.status(401).json({ message: 'Not authorized, token verification failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no security token provided' });
    }
};