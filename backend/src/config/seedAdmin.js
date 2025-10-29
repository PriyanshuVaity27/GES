// Includes the hardcoded users and relationships
const User = require('../models/User.model');
const bcrypt = require('bcryptjs');

const ADMIN_USERNAME = 'clayton.reynolds';
const ADMIN_PASSWORD = 'Green@7581'; 

const EMPLOYEE_USERS = [
    { username: 'prathmesh.tare', password: 'Green@7581' },
    { username: 'laviana.reynolds', password: 'Green@7581' },
];

const seedUsers = async () => {
    try {
        let adminUser = await User.findOne({ username: ADMIN_USERNAME });

        // 1. Seed/Update Admin
        if (!adminUser) {
            adminUser = await User.create({
                username: ADMIN_USERNAME,
                password: ADMIN_PASSWORD,
                role: 'admin',
                boss_id: null
            });
            console.log(`✅ Admin ${ADMIN_USERNAME} created.`);
        } else if (adminUser.role !== 'admin') {
             // Ensure existing user is admin if username matches
             await User.findByIdAndUpdate(adminUser._id, { role: 'admin' });
             console.log(`🔄 Admin ${ADMIN_USERNAME} role updated.`);
        } else {
             console.log(`Admin ${ADMIN_USERNAME} ready.`);
        }

        // 2. Seed Employees, linking them to the Admin
        for (const emp of EMPLOYEE_USERS) {
            const employeeExists = await User.findOne({ username: emp.username });

            if (!employeeExists) {
                await User.create({
                    username: emp.username,
                    password: emp.password,
                    role: 'employee',
                    boss_id: adminUser._id // Linking to the Admin
                });
                console.log(`✅ Employee ${emp.username} created and linked to Admin.`);
            }
        }
    } catch (error) {
        console.error('❌ Error during user seeding:', error.message);
    }
};

module.exports = seedUsers;