// // server/src/models/User.model.js
// import mongoose from 'mongoose'; // <-- CHANGED
// import bcrypt from 'bcryptjs'; // <-- CHANGED

// const userSchema = new mongoose.Schema({
//     username: {
//         type: String,
//         required: [true, 'Username is required'],
//         unique: true,
//         trim: true,
//     },
//     password: {
//         type: String,
//         required: [true, 'Password is required'],
//         minlength: [8, 'Password must be at least 8 characters'],
//         select: false,
//     },
//     role: {
//         type: String,
//         enum: ['admin', 'employee'],
//         default: 'employee',
//     },
//     boss_id: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         default: null,
//     }
// }, { timestamps: true });

// // Pre-save hook
// userSchema.pre('save', async function (next) {
//     if (!this.isModified('password')) {
//         return next();
//     }
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
//     next();
// });

// // Instance method
// userSchema.methods.matchPassword = async function (enteredPassword) {
//     return await bcrypt.compare(enteredPassword, this.password);
// };

// const User = mongoose.model('User', userSchema);

// export default User; // <-- CHANGED (from module.exports)


// server/src/models/User.model.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false, // Prevents password from being returned in queries by default
    },
    role: {
        type: String,
        enum: ['admin', 'employee'], // Keep using 'employee' internally
        default: 'employee',
    },
    boss_id: { // Links employee to their admin/boss (null for Admin)
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    // --- ADDED status field ---
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active',
    }
}, { timestamps: true }); // Timestamps automatically add createdAt and updatedAt

// Pre-save hook to hash password
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Instance method to compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
    // Need to select password explicitly when finding user for login
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;