import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, Clock, Phone, Users, HardHat, 
    Package, LandPlot, User, Code, LogOut, X, Menu, FileSpreadsheet 
} from 'lucide-react';

// --- DEFINITIVE NAVIGATION ITEMS WITH CORRECTED ROLE ASSIGNMENTS ---
const NAV_ITEMS_FULL = [
    // --- SHARED ACCESS (Visible to BOTH User and Admin) ---
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', role: 'user' },
    { name: 'Profile', icon: User, path: '/user-profile', role: 'user' },
    { name: 'Lands/Properties', icon: LandPlot, path: '/lands', role: 'user' },
    { name: 'Leads', icon: Phone, path: '/leads', role: 'user' },
    { name: 'Developers', icon: Code, path: '/developers', role: 'user' },
    { name: 'Contacts', icon: Users, path: '/contacts', role: 'user' },
    { name: 'Projects', icon: HardHat, path: '/projects', role: 'user' },
    { name: 'Inventory', icon: Package, path: '/inventory', role: 'user' },

    // --- ADMIN ONLY ACCESS (Restricted) ---
    { name: 'Pending Actions', icon: Clock, path: '/pending-actions', role: 'admin' },
    { name: 'Import/Export', icon: FileSpreadsheet, path: '/import-export', role: 'admin' },
    { name: 'Users', icon: User, path: '/users', role: 'admin' }, // User management
];

// --- STYLING ---
const getLinkClasses = (isActive) => `
    flex items-center space-x-4 p-3 rounded-xl text-base transition-all duration-300 font-sans 
    hover:bg-teal-50 hover:text-teal-600
    ${isActive 
      ? 'bg-teal-100 text-teal-700 font-semibold shadow-inner'
      : 'text-gray-600 font-medium'
    }
`;

const Sidebar = ({ isOpen, onClose, onSignOut }) => {
    const location = useLocation();
    // Get the stored role: 'admin' or 'user' (from LoginPage)
    const userRole = localStorage.getItem('userRole') || 'guest'; 

    // 🎯 FILTER NAVIGATION LOGIC
    const filteredNavItems = useMemo(() => {
        return NAV_ITEMS_FULL.filter(item => {
            // Show all if the user is an ADMIN
            if (userRole === 'admin') return true;
            
            // Show only items explicitly marked 'user' if the user is a BASIC USER
            if (userRole === 'user' && item.role === 'user') return true;
            
            return false;
        });
    }, [userRole]);

    return (
        <>
            {/* 1. Mobile Backdrop */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
                    onClick={onClose}
                    aria-label="Close sidebar"
                    role="button"
                ></div>
            )}

            {/* 2. Sidebar Content with Sliding Transition */}
            <div 
                className={`
                    fixed top-0 left-0 h-screen w-64 bg-gray-50 border-r border-gray-200 p-5 flex flex-col shadow-2xl z-40 
                    transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                    md:relative md:translate-x-0 md:shadow-xl md:w-60
                `}
            >
                
                {/* Header/Branding */}
                <div className="py-4 px-2 mb-8 border-b border-gray-100 flex flex-col items-center relative">
                    <img 
                        src="https://greenearthspaces.com/wp-content/uploads/2021/07/Final-Logo.png"
                        alt="Green Earth Spaces Logo"
                        className="w-36 h-auto mb-2"
                    />
                    <p className="text-lg text-teal-700 font-extrabold font-serif tracking-widest">
                        EDGE
                    </p>
                    <p className="text-xs text-gray-500 mt-0">Sharper Insights. Smarter Space</p>

                    {/* Close Button - Only visible on mobile */}
                    <button 
                        onClick={onClose} 
                        className="absolute top-4 right-2 text-gray-600 hover:text-teal-600 md:hidden p-1 rounded-full transition-colors duration-200" 
                        aria-label="Close menu"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Main Navigation Links (Filtered by Role) */}
                <nav className="flex-1 space-y-2 overflow-y-auto" aria-label="Main Navigation">
                    {filteredNavItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path) && item.path !== "/";
                        const IconComponent = item.icon;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={onClose} 
                                className={getLinkClasses(isActive)}
                                aria-current={isActive ? "page" : undefined}
                            >
                                <IconComponent 
                                    size={20} 
                                    className={isActive ? 'text-teal-700' : 'text-gray-500 transition-colors'} 
                                />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer/Logout Link */}
                <div className="mt-auto pt-6 border-t border-gray-200">
                    <button
                        onClick={onSignOut}
                        className="w-full flex items-center space-x-4 p-3 rounded-xl text-base font-bold text-red-600 hover:bg-red-50 transition-all duration-300 font-sans group"
                        aria-label="Sign out of the application"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;