// server.js
import 'dotenv/config'; // Use this import style for dotenv
import app from './src/app.js'; // Note the .js extension
import connectDB from './src/config/database.js'; // Note the .js extension
//import seedUsers from './src/config/seedAdmin.js'; // Note the .js extension

const PORT = process.env.PORT || 5000;

connectDB();
//seedUsers(); // Run the seeder before starting the server

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});