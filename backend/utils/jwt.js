const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your_super_secret_key_for_dentacrm_project'; // In a real app, use environment variables!
const JWT_EXPIRES_IN = '1d';

const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        console.error("Invalid token:", error.message);
        throw new Error("Invalid token");
    }
};

module.exports = {
    generateToken,
    verifyToken,
};
