const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization');
    console.log("Auth middleware - Token:", token);
    if (!token) return res.status(401).send({ message: 'Access denied' });
    try {
        const decodedToken = token?.replace('Bearer ', '');
        console.log("Auth middleware - Decoded token:", decodedToken);
        req.user = jwt.verify(decodedToken, process.env.JWT_SECRET);
        console.log("Auth middleware - User:", req.user);
        next();
    } catch (err) {
        console.log("Auth middleware - Error:", err);
        res.status(400).send({ message: 'Invalid token' });
    }
};

module.exports = authMiddleware;
