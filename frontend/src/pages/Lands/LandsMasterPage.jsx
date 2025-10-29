import React, { useState } from 'react'; // <-- Import useState
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';
import LandFormModal from '../../components/LandFormModal'; // <-- Import the Land Form Modal


const LAND_TYPES = [
    { label: "All Properties", path: "all", addButton: "+ New Property", count: 3 },
];

const LandsMasterPage = () => {
    // 1. State to control the visibility of the modal popup
    const [isModalOpen, setIsModalOpen] = useState(false); 

    const location = useLocation();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const activeType = pathSegments.pop() || 'all'; 
    const currentConfig = LAND_TYPES.find(type => type.path === activeType) || LAND_TYPES[0];

    const handleFormSubmit = (data) => {
        console.log("Land data successfully submitted:", data);
        setIsModalOpen(false); // Close modal after submission
        // In a real app, handle API submission and refresh
    };

    return (
        <div className="space-y-6">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">Lands & Property Management</h1>
                        <p className="text-gray-600 font-sans">Manage all land assets and potential development sites.</p>
                    </div>

                    {/* Action Buttons Group */}
                    <div className="flex space-x-3">
                      {/*  <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                      <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 DYNAMIC ADD BUTTON: NOW A MODAL TRIGGER */}
                        <button
                            onClick={() => setIsModalOpen(true)} // <-- TRIGGERS THE MODAL
                            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area (Renders tabs) */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6">
                    {LAND_TYPES.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path} // Links to the sub-route (e.g., "all")
                            className={`
                                py-2 px-3 text-base font-semibold transition-colors duration-150 relative
                                ${activeType === type.path
                                    ? 'text-indigo-600 border-b-2 border-indigo-600' // Active Tab Style
                                    : 'text-gray-600 hover:text-indigo-500' // Inactive Tab Style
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
            
            {/* 4. LAND FORM MODAL POPUP (Conditionally rendered) */}
            <LandFormModal
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleFormSubmit}
            />
            
        </div>
    );
};

export default LandsMasterPage;