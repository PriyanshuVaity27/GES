import React from 'react';
import { User, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        // The header is designed to be a component inside MainLayout's fixed header area
        <div className="flex justify-between items-center w-full bg-white">
            
            {/* Left Side: Branding */}
            <h1 className="text-xl font-bold text-slate-800 tracking-wide font-sans">
                Green Spaces
            </h1>
            
            {/* Right Side: Admin User Profile Link */}
            <Link 
                to="/user-profile" 
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 transition duration-150"
                aria-label="User Profile and Admin Menu"
            >
                <div className="flex flex-col items-end text-sm leading-none">
                    <span className="font-semibold text-gray-700">Admin User</span>
                    <span className="text-xs text-gray-500">Admin</span>
                </div>
                {/* User Icon */}
                <User size={24} className="text-indigo-600 border border-indigo-600 rounded-full p-0.5" />
                <ChevronDown size={16} className="text-gray-500" />
            </Link>
        </div>
    );
};

export default Header;