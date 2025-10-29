import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react'; // Only 'Plus' is needed now
import LeadFormModal from '../../components/LeadFormModal'; 

// Configuration for lead types/tabs
const LEAD_TYPES = [
    { label: "All Leads", path: "all", addButton: "+ New Lead", count: 3 },
    // You could easily add more types here:
    // { label: "Hot Leads", path: "hot", addButton: "+ Hot Lead", count: 1 },
];

const LeadsMasterPage = () => {
    // State to control the visibility of the modal popup
    const [isModalOpen, setIsModalOpen] = useState(false); 

    const location = useLocation();
    // Get the last path segment (e.g., 'all' from '/leads/all')
    const activeType = location.pathname.split('/').filter(Boolean).pop(); 
    const currentConfig = LEAD_TYPES.find(type => type.path === activeType) || LEAD_TYPES[0];

    // Handler for when the modal form successfully submits data
    const handleFormSubmit = (data) => {
        console.log("Lead data successfully submitted from modal:", data);
        setIsModalOpen(false); // Close the modal
        // TODO: In a real app, trigger a data refresh here
    };

    return (
        <div className="space-y-6">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">Leads Management</h1>
                        <p className="text-gray-600 font-sans">Track and manage all potential clients and prospects.</p>
                    </div>

                    {/* Action Button (Simplified) */}
                    <div className="flex space-x-3">
                        
                        {/* 🎯 NEW LEAD BUTTON: Triggers the Modal 
                        <button
                            onClick={() => setIsModalOpen(true)} 
                            className="flex items-center bg-green-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-green-700 transition duration-150"
                        >
                            <Plus size={18} className="mr-2" /> **{currentConfig.addButton}**
                        </button>*/}
                    </div>
                </div>
            </header>

            {/* --- */}

            {/* 2. Tab Navigation Area (Uses a clean, modern tab style) */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6">
                    {LEAD_TYPES.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path}
                            className={`
                                py-2 px-3 text-base font-semibold transition-colors duration-150 relative
                                ${activeType === type.path
                                    ? 'text-indigo-600 border-b-2 border-indigo-600' // Active tab style
                                    : 'text-gray-600 hover:text-indigo-500' // Inactive tab style
                                }
                            `}
                        >
                            {type.label}
                            {/* Lead Count Badge */}
                            <span className="ml-1 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                {type.count}
                            </span>
                        </Link>
                    ))}
                </nav>
            </div>
            
            {/* --- */}

            {/* 3. Dynamic Content Area */}
            {/* This is where the specific lead list component will be rendered */}
            <Outlet />
            
            {/* 4. LEAD FORM MODAL POPUP */}
            <LeadFormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleFormSubmit}
            />
            
        </div>
    );
};

export default LeadsMasterPage;