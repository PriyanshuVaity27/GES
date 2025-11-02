import React from 'react';
import { User, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        // The header is designed to be a component inside MainLayout's fixed header area
        <div className="flex justify-between items-center w-full bg-white">
            
            {/* Left Side: Branding */}
            <h1 className="text-xl font-bold text-slate-800 tracking-wide font-sans">
                Green Earth Spaces
            </h1>
            
            {/* Right Side: Admin User Profile Link */}
           
        </div>
    );
};

export default Header;