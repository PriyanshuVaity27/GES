// server/src/config/database.js
import mongoose from 'mongoose'; // <-- CHANGED

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('🧱 MongoDB connected successfully!');
    } catch (err) {
        console.error(`❌ MongoDB connection error: ${err.message}`);
        process.exit(1); 
    }
};

export default connectDB; // <-- CHANGED