const { verifyToken } = require('../utils/jwt');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Ruxsat yo\'q: Token topilmadi' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyToken(token);
        req.user = decoded; // Add user payload to request
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Ruxsat yo\'q: Yaroqsiz token' });
    }
};

const superadminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        next();
    } else {
        return res.status(403).json({ message: 'Ruxsat yo\'q: Faqat superadminlar uchun' });
    }
};


module.exports = {
    authMiddleware,
    superadminMiddleware
};
