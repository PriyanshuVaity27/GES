import React, { useState } from 'react'; // <-- Ensure useState is imported
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';
import LeadFormModal from '../../components/LeadFormModal'; // <-- Import the Modal Component

const LEAD_TYPES = [
    { label: "All Leads", path: "all", addButton: "+ New Lead", count: 3 },
];

const LeadsMasterPage = () => {
    // 1. State to control the visibility of the modal popup
    const [isModalOpen, setIsModalOpen] = useState(false); 

    const location = useLocation();
    const activeType = location.pathname.split('/').filter(Boolean).pop();
    const currentConfig = LEAD_TYPES.find(type => type.path === activeType) || LEAD_TYPES[0];

    const handleFormSubmit = (data) => {
        console.log("Lead data successfully submitted from modal:", data);
        // The modal component handles closing itself via the onSubmit chain, but 
        // we include setIsModalOpen(false) here for explicit clarity in the parent handler.
        setIsModalOpen(false); 
        // In a real application, you would now refresh the list data here.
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

                    {/* Action Buttons Group */}
                    <div className="flex space-x-3">
                        <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                        <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 NEW LEAD BUTTON: Replaced Link with Button to trigger Modal */}
                        <button
                            onClick={() => setIsModalOpen(true)} // <-- TRIGGERS THE MODAL
                            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area (Single Tab) */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6">
                    {LEAD_TYPES.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path}
                            className={`
                                py-2 px-3 text-base font-semibold transition-colors duration-150 relative
                                ${activeType === type.path
                                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-gray-600 hover:text-indigo-500'
                                }
                            `}
                        >
                            {type.label}
                            <span className="ml-1 text-gray-500 font-normal">
                                {type.count}
                            </span>
                        </Link>
                    ))}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area */}
            <Outlet />
            
            {/* 4. LEAD FORM MODAL POPUP (Conditionally rendered) */}
            <LeadFormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} // Passed to Modal for internal closing
                onSubmit={handleFormSubmit} // Passed to Modal for data transfer/submission
            />
            
        </div>
    );
};

export default LeadsMasterPage;