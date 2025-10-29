require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const seedUsers = require('./src/config/seedAdmin'); // Use the consolidated seeder
const PORT = process.env.PORT || 5000;

connectDB();
seedUsers(); // Run the seeder before starting the server

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});