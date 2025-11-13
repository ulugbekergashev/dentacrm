const express = require('express');
const authRouter = require('./auth');
const dataRouter = require('./data');

const router = express.Router();

router.use('/auth', authRouter);
router.use('/', dataRouter); // Mount data routes at the root of /api

module.exports = router;
