import React, { useState, useEffect, useMemo } from 'react';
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
    Clock,
    Loader2, // Added for loading
    AlertTriangle // Added for errors
} from 'lucide-react';

// --- Animation Variants (Global Scope) ---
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

/**
 * --- 1. Enhanced KPI Card Component ---
 * (No changes needed, already accepts props)
 */
const StatCard = ({ title, value, change, changeColor, icon: Icon, iconBg, iconColor }) => {
    return (
        <motion.div
            variants={itemVariants}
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
 * (No changes needed, already accepts props)
 */
const ProgressWidget = ({ title, data }) => (
    <motion.div 
        variants={itemVariants}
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
 * --- 3. Activity Widget Component (Refactored) ---
 * Now accepts 'activities' as a prop instead of being hard-coded
 */
const ActivityWidget = ({ activities = [] }) => {
    return (
        <motion.div 
            variants={itemVariants}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
            <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-3 font-sans">Recent Activities</h3>
            <div className="space-y-4 max-h-[200px] overflow-y-auto">
                {activities.length > 0 ? activities.map((activity, index) => (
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
                )) : (
                    <p className="text-sm text-gray-500">No recent activity.</p>
                )}
            </div>
        </motion.div>
    );
};

// --- Helper: Loading Component ---
const LoadingComponent = () => (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center">
            <Loader2 size={48} className="text-indigo-600 animate-spin" />
            <p className="text-lg text-gray-700 mt-4 font-sans">Loading Dashboard Data...</p>
        </div>
    </div>
);

// --- Helper: Error Component ---
const ErrorComponent = ({ message }) => (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center p-8 bg-white shadow-xl rounded-lg border border-red-200">
            <AlertTriangle size={48} className="text-red-600" />
            <p className="text-lg text-red-700 mt-4 font-sans font-bold">Error Fetching Data</p>
            <p className="text-gray-600 mt-1">{message}</p>
        </div>
    </div>
);

// --- Mock API Data ---
const mockApiData = {
    kpi: {
        totalLeads: 142,
        activeDevelopers: 38,
        activeInventory: 592,
        totalDevelopers: 65,
        leadChangePercent: 12,
        activeDeveloperChangePercent: 8,
        activeInventoryChangePercent: -5,
        totalDeveloperChangePercent: 15,
    },
    leadsByStatus: [
        { label: 'In Progress', count: 42 },
        { label: 'New', count: 75 },
        { label: 'Qualified', count: 25 },
    ],
    spaceRequirements: [
        { label: 'Office', count: 88 },
        { label: 'Retail', count: 22 },
        { label: 'Warehouse', count: 32 },
    ],
    recentActivity: [
        { icon: UserPlus, iconColor: 'text-blue-500', text: 'New lead "ABC Corp" was assigned.', time: '2m ago' },
        { icon: CheckCircle, iconColor: 'text-green-500', text: 'Developer "BuildRight" status updated to Active.', time: '1h ago' },
        { icon: Package, iconColor: 'text-orange-500', text: 'Inventory "Downtown Loft" marked as sold.', time: '3h ago' },
        { icon: UserPlus, iconColor: 'text-blue-500', text: 'New lead "Future Homes" was added.', time: 'Yesterday' },
        { icon: CheckCircle, iconColor: 'text-green-500', text: 'Lead "ABC Corp" status changed to "In Progress".', time: 'Yesterday' },
    ]
};

// --- Helper Function to process widget data ---
const processDataForWidget = (data, colors) => {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    if (total === 0) {
        return data.map((item, index) => ({
            ...item,
            percentage: 0,
            color: colors[index % colors.length]
        }));
    }
    
    return data.map((item, index) => ({
        ...item,
        percentage: (item.count / total) * 100,
        color: colors[index % colors.length]
    }));
};


/**
 * --- Main Dashboard Component (Refactored for Dynamic Data) ---
 */
const MainDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const today = new Date().toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    // --- Data Fetching Effect ---
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                // Simulate API call delay
                await new Promise(resolve => setTimeout(resolve, 1500));

                // --- In a real app, this would be your fetch() call: ---
                // const response = await fetch('/api/dashboard/stats', {
                //     headers: { 'Authorization': `Bearer ${localStorage.getItem('userToken')}` }
                // });
                // if (!response.ok) throw new Error('Network response was not ok');
                // const data = await response.json();
                // setDashboardData(data);
                
                // Using mock data for demonstration
                setDashboardData(mockApiData);
                setError(null);

            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
                setError(err.message || "An unknown error occurred.");
                setDashboardData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []); // Empty dependency array [] means this runs once on mount

    // --- Process data for widgets using useMemo ---
    const processedLeadData = useMemo(() => {
        if (!dashboardData) return [];
        const colors = ['bg-indigo-500', 'bg-blue-500', 'bg-yellow-500'];
        return processDataForWidget(dashboardData.leadsByStatus, colors);
    }, [dashboardData]);

    const processedSpaceData = useMemo(() => {
        if (!dashboardData) return [];
        const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500'];
        return processDataForWidget(dashboardData.spaceRequirements, colors);
    }, [dashboardData]);

    // --- Render Loading/Error States ---
    if (loading) {
        return <LoadingComponent />;
    }

    if (error) {
        return <ErrorComponent message={error} />;
    }

    // --- Render Dashboard (only if data is successfully fetched) ---
    if (!dashboardData) {
        return null; // or a "no data" message
    }

    // Destructure KPI data for easier use
    const { kpi, recentActivity } = dashboardData;

    return (
        <motion.div 
            className="p-6 md:p-8 space-y-6 bg-slate-50 min-h-screen"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            
            {/* 1. Page Header */}
            <motion.header 
                variants={itemVariants}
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

            {/* 2. KPI Stat Cards Row (Now Dynamic) */}
            <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                variants={containerVariants} 
            >
                <StatCard 
                    title="Total Leads" 
                    value={kpi.totalLeads.toString()}
                    change={`${kpi.leadChangePercent > 0 ? '+' : ''}${kpi.leadChangePercent}%`}
                    changeColor={kpi.leadChangePercent > 0 ? 'text-green-600' : 'text-red-600'}
                    icon={Users} 
                    iconBg="bg-blue-500" 
                    iconColor="text-blue-500"
                />
                <StatCard 
                    title="Active Developers" 
                    value={kpi.activeDevelopers.toString()}
                    change={`${kpi.activeDeveloperChangePercent > 0 ? '+' : ''}${kpi.activeDeveloperChangePercent}%`}
                    changeColor={kpi.activeDeveloperChangePercent > 0 ? 'text-green-600' : 'text-red-600'}
                    icon={Briefcase} 
                    iconBg="bg-green-500" 
                    iconColor="text-green-500"
                />
                <StatCard 
                    title="Active Inventory" 
                    value={kpi.activeInventory.toString()}
                    change={`${kpi.activeInventoryChangePercent > 0 ? '+' : ''}${kpi.activeInventoryChangePercent}%`}
                    changeColor={kpi.activeInventoryChangePercent > 0 ? 'text-green-600' : 'text-red-600'}
                    icon={Package} 
                    iconBg="bg-orange-500" 
                    iconColor="text-orange-500"
                />
                <StatCard 
                    title="Total Developers" 
                    value={kpi.totalDevelopers.toString()}
                    change={`${kpi.totalDeveloperChangePercent > 0 ? '+' : ''}${kpi.totalDeveloperChangePercent}%`}
                    changeColor={kpi.totalDeveloperChangePercent > 0 ? 'text-green-600' : 'text-red-600'}
                    icon={Zap} 
                    iconBg="bg-purple-500" 
                    iconColor="text-purple-500"
                />
            </motion.div>

            {/* 3. Main Widgets Row (Now Dynamic) */}
            <motion.div 
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                variants={containerVariants}
            >
                <ProgressWidget title="Leads by Status" data={processedLeadData} />
                <ProgressWidget title="Space Requirements" data={processedSpaceData} />
                <ActivityWidget activities={recentActivity} />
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
