import React from 'react';
import { motion } from 'framer-motion'; 
import { 
    TrendingUp, 
    TrendingDown, 
    Users, 
    Package, 
    Briefcase, 
    Zap,
    UserPlus,
    CheckCircle,
    Clock 
} from 'lucide-react';

// --- FIX: Moved animation variants here (Global Scope) ---
// Now all components in this file can access them.
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
        opacity: 1,
        transition: { 
            staggerChildren: 0.1, 
            delayChildren: 0.2 
        }
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
        opacity: 1, 
        y: 0,
        transition: { type: 'spring', stiffness: 100 }
    },
};
// --- END OF FIX ---


/**
 * --- 1. Enhanced KPI Card Component ---
 * (No changes needed inside this component)
 */
const StatCard = ({ title, value, change, changeColor, icon: Icon, iconBg, iconColor }) => {
    return (
        <motion.div
            variants={itemVariants} // Now this will work
            whileHover={{ 
                scale: 1.03, 
                transition: { type: 'spring', stiffness: 300 } 
            }}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 cursor-pointer"
        >
            <div className="flex justify-between items-start">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</p>
                <div className={`p-3 rounded-full ${iconBg} ${iconColor} bg-opacity-10`}>
                    <Icon size={20} />
                </div>
            </div>
            
            <p className="text-3xl font-bold text-slate-800 font-sans mt-2">{value}</p>
            
            <div className="mt-4 flex items-center">
                <span className={`flex items-center text-xs font-semibold ${changeColor}`}>
                    {changeColor === 'text-green-600' ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                    {change}
                </span>
                <span className="text-xs text-gray-500 ml-2">vs last month</span>
            </div>
        </motion.div>
    );
};

/**
 * --- 2. Enhanced Progress Widget Component ---
 * (No changes needed inside this component)
 */
const ProgressWidget = ({ title, data }) => (
    <motion.div 
        variants={itemVariants} // Now this will work
        className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
    >
        <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-3 font-sans">{title}</h3>
        <div className="space-y-5">
            {data.map((item, index) => (
                <div key={index}>
                    <div className="flex justify-between text-sm text-gray-700 mb-1">
                        <span className="font-medium">{item.label}</span>
                        <span className="font-bold">{item.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <motion.div 
                            className={`h-2.5 rounded-full ${item.color}`}
                            initial={{ width: '0%' }}
                            animate={{ width: `${item.percentage}%` }}
                            transition={{ 
                                duration: 0.8, 
                                ease: 'easeInOut',
                                delay: 0.3 + index * 0.1 
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    </motion.div>
);

/**
 * --- 3. NEW: Activity Widget Component ---
 * (No changes needed inside this component)
 */
const ActivityWidget = () => {
    const activities = [
        { icon: UserPlus, iconColor: 'text-blue-500', text: 'New lead "ABC Corp" was assigned.', time: '2m ago' },
        { icon: CheckCircle, iconColor: 'text-green-500', text: 'Developer "BuildRight" status updated to Active.', time: '1h ago' },
        { icon: Package, iconColor: 'text-orange-500', text: 'Inventory "Downtown Loft" marked as sold.', time: '3h ago' },
        { icon: UserPlus, iconColor: 'text-blue-500', text: 'New lead "Future Homes" was added.', time: 'Yesterday' },
    ];

    return (
        <motion.div 
            variants={itemVariants} // Now this will work
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-3 font-sans">Recent Activities</h3>
            <div className="space-y-4">
                {activities.map((activity, index) => (
                    <div key={index} className="flex items-start">
                        <div className={`mt-1 p-1.5 rounded-full bg-gray-100 ${activity.iconColor}`}>
                            <activity.icon size={16} />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-gray-700">{activity.text}</p>
                            <span className="text-xs text-gray-400 flex items-center">
                                <Clock size={12} className="mr-1" />
                                {activity.time}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};


/**
 * --- Main Dashboard Component ---
 */
const MainDashboard = () => {
    const today = new Date().toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    const leadStatusData = [
        { label: 'In Progress', count: 1, percentage: 50, color: 'bg-indigo-500' },
        { label: 'New', count: 1, percentage: 50, color: 'bg-blue-500' },
    ];
    const spaceReqData = [
        { label: 'Office', count: 1, percentage: 60, color: 'bg-blue-500' },
        { label: 'Retail', count: 1, percentage: 40, color: 'bg-green-500' },
    ];

    // Animation variants are now defined at the top, so they are removed from here.

    return (
        <motion.div 
            className="p-6 md:p-8 space-y-6 bg-slate-50 min-h-screen"
            variants={containerVariants} // This still works
            initial="hidden"
            animate="visible"
        >
            
            {/* 1. Page Header */}
            <motion.header 
                variants={itemVariants} // This still works
                className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b"
            >
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 font-sans">CRM Dashboard</h1>
                    <p className="text-gray-600 font-sans mt-1">Welcome, Admin User! Here's what's happening today.</p>
                </div>
                <p className="text-sm font-medium text-gray-500 font-sans mt-2 md:mt-0">
                    {today}
                </p>
            </motion.header>

            {/* 2. KPI Stat Cards Row */}
            <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                variants={containerVariants} 
            >
                <StatCard 
                    title="Total Leads" 
                    value="2" 
                    change="+12%" 
                    changeColor="text-green-600" 
                    icon={Users} 
                    iconBg="bg-blue-500" 
                    iconColor="text-blue-500"
                />
                <StatCard 
                    title="Active Developers" 
                    value="2" 
                    change="+8%" 
                    changeColor="text-green-600" 
                    icon={Briefcase} 
                    iconBg="bg-green-500" 
                    iconColor="text-green-500"
                />
                <StatCard 
                    title="Active Inventory" 
                    value="0" 
                    change="-5%" 
                    changeColor="text-red-600" 
                    icon={Package} 
                    iconBg="bg-orange-500" 
                    iconColor="text-orange-500"
                />
                <StatCard 
                    title="Total Developers" 
                    value="2" 
                    change="+15%" 
                    changeColor="text-green-600" 
                    icon={Zap} 
                    iconBg="bg-purple-500" 
                    iconColor="text-purple-500"
                />
            </motion.div>

            {/* 3. Main Widgets Row */}
            <motion.div 
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                variants={containerVariants}
            >
                <ProgressWidget title="Leads by Status" data={leadStatusData} />
                <ProgressWidget title="Space Requirements" data={spaceReqData} />
                <ActivityWidget />
            </motion.div>
            
            {/* 4. Footer */}
            <motion.footer 
                variants={itemVariants} 
                className="pt-4 text-xs text-gray-400 text-center"
            >
                © 2025 @ BuilderCRM | All Rights Reserved.
            </motion.footer>

        </motion.div>
    );
};

export default MainDashboard;