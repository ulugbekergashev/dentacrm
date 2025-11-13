const fs = require('fs');
const path = require('path');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const { generateInitialData } = require('./seed-data-generator');

const dbFilePath = path.join(__dirname, '..', 'db.json');

function seedDatabase() {
    console.log('Seeding database...');
    
    try {
        const data = generateInitialData();
        
        const adapter = new FileSync(dbFilePath);
        const db = low(adapter);
        
        // Set defaults (in case the file is empty) and write the data
        db.defaults(data).write();
        
        console.log('Database seeded successfully!');
        console.log(`Database file created at: ${dbFilePath}`);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
