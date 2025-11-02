// src/components/Sidebar.js or wherever it's located

import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Clock, Phone, Users, HardHat,
    Package, LandPlot, User, Code, LogOut, X, Menu, FileSpreadsheet ,UserIcon
} from 'lucide-react';

const NAV_ITEMS_FULL = [
    // --- SHARED ACCESS ---
    // Note: The 'role' here still defines *minimum* access level
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', role: 'employee' }, // Changed 'user' to 'employee'
   // { name: 'Profile', icon: User, path: '/user-profile', role: 'employee' },          // Changed 'user' to 'employee'
    { name: 'Lands/Properties', icon: LandPlot, path: '/lands', role: 'employee' },    // Changed 'user' to 'employee'
    { name: 'Leads', icon: Phone, path: '/leads', role: 'employee' },                   // Changed 'user' to 'employee'
    { name: 'Developers', icon: Code, path: '/developers', role: 'employee' },         // Changed 'user' to 'employee'
    { name: 'Contacts', icon: Users, path: '/contacts', role: 'employee' },             // Changed 'user' to 'employee'
    { name: 'Projects', icon: HardHat, path: '/projects', role: 'employee' },           // Changed 'user' to 'employee'
    { name: 'Inventory', icon: Package, path: '/inventory', role: 'employee' },         // Changed 'user' to 'employee'
     { name: 'Import/Export', icon: FileSpreadsheet, path: '/import-export', role: 'employee' },
    // --- ADMIN ONLY ACCESS ---
    { name: 'Pending Actions', icon: Clock, path: '/pending-actions', role: 'admin' },
    { name: 'Users', icon: UserIcon, path: '/users', role: 'admin' }, // Changed icon name slightly
];

// --- STYLING --- (Remains the same)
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
    // Get the stored role: 'admin' or 'employee'
    const userRole = localStorage.getItem('userRole') || 'guest';

    // 🎯 FILTER NAVIGATION LOGIC
    const filteredNavItems = useMemo(() => {
        return NAV_ITEMS_FULL.filter(item => {
            // Show item if the user is an ADMIN
            if (userRole === 'admin') return true;

            // --- THIS IS THE FIX ---
            // Show item if the user is an EMPLOYEE and the item's minimum role is 'employee'
            if (userRole === 'employee' && item.role === 'employee') return true;
            // --- END FIX ---

            // Don't show admin-only items to employees, or anything to guests
            return false;
        });
    }, [userRole]);

    // --- JSX Rendering (Remains the same) ---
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

            {/* 2. Sidebar Content */}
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

                    {/* Close Button - Mobile */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-2 text-gray-600 hover:text-teal-600 md:hidden p-1 rounded-full transition-colors duration-200"
                        aria-label="Close menu"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Main Navigation Links */}
                <nav className="flex-1 space-y-2 overflow-y-auto" aria-label="Main Navigation">
                    {filteredNavItems.map((item) => {
                        // Handle root path '/' specifically if needed, otherwise default logic is fine
                        const isActive = location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== "/");
                        const IconComponent = item.icon;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={onClose} // Close sidebar on mobile after navigation
                                className={getLinkClasses(isActive)}
                                aria-current={isActive ? "page" : undefined}
                            >
                                <IconComponent
                                    size={20}
                                    className={isActive ? 'text-teal-700' : 'text-gray-500 group-hover:text-teal-600 transition-colors'} // Added group-hover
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