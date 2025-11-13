const express = require('express');
const cors = require('cors');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

const apiRouter = require('./api');

// --- DATABASE SETUP ---
const dbPath = path.join(__dirname, 'db.json');
if (!fs.existsSync(dbPath)) {
    console.error("Database file (db.json) not found. Please run 'npm run seed' first.");
    process.exit(1);
}
const adapter = new FileSync(dbPath);
const db = low(adapter);

// --- EXPRESS APP SETUP ---
const app = express();
const PORT = process.env.PORT || 3001;

// --- MIDDLEWARE ---
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // for parsing application/json

// Add db instance to all requests
app.use((req, res, next) => {
    req.db = db;
    next();
});

// --- ROUTES ---
app.get('/', (req, res) => {
    res.send('DentaCRM Backend is running!');
});

app.use('/api', apiRouter);

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
