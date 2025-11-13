const express = require('express');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/jwt');
const { authMiddleware } = require('./middleware');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Login va parol talab qilinadi" });
    }

    const user = req.db.get('users').find({ username: username.toLowerCase() }).value();

    if (!user) {
        return res.status(401).json({ message: "Login yoki parol xato" });
    }

    const isPasswordMatch = bcrypt.compareSync(password, user.passwordHash);

    if (!isPasswordMatch) {
        return res.status(401).json({ message: "Login yoki parol xato" });
    }

    // Don't send password hash to client
    const { passwordHash, ...userPayload } = user;
    
    const token = generateToken(userPayload);

    res.json({ user: userPayload, token });
});


// GET /api/auth/session - Restore session using token
router.get('/session', authMiddleware, (req, res) => {
    // If authMiddleware passes, req.user will be populated
    res.json({ user: req.user });
});


module.exports = router;
