import React, { useState } from 'react'; // Import useState for modal control
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';

// --- IMPORT ALL SPECIALIZED PROJECT MODAL COMPONENTS ---
// Note: You must ensure these files exist in src/components/projects/
import CorporateProjFormModal from '../../components/projects/CorporateProjFormModal';
import CoworkingProjFormModal from '../../components/projects/CoworkingProjFormModal';
import WarehouseProjFormModal from '../../components/projects/WarehouseProjFormModal';
import RetailMallProjFormModal from '../../components/projects/RetailMallProjFormModal';


const PROJECT_TYPES = [
    { label: "Corporate Buildings", path: "corporate", addButton: "+ New Corp Project", count: 0, modal: CorporateProjFormModal },
    { label: "Coworking Spaces", path: "coworking", addButton: "+ New Cowork Project", count: 0, modal: CoworkingProjFormModal },
    { label: "Warehouses", path: "warehouses", addButton: "+ New Warehouse Project", count: 0, modal: WarehouseProjFormModal },
    { label: "Retail/Mall", path: "retail", addButton: "+ New Retail Project", count: 0, modal: RetailMallProjFormModal },
];

const ProjectsMasterPage = () => {
    // State to control the visibility of the modal popup
    const [isModalOpen, setIsModalOpen] = useState(false); 
    
    const location = useLocation();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    // Gets the active path segment (e.g., 'corporate', 'coworking')
    const activeType = pathSegments.pop() || 'corporate'; 
    
    // Determine the configuration for the active tab
    const currentConfig = PROJECT_TYPES.find(type => type.path === activeType) || PROJECT_TYPES[0];

    // Determine which Modal Component to render based on the active tab
    const CurrentModalComponent = currentConfig.modal;

    const handleFormSubmit = (data) => {
        console.log(`Submitting new ${data.type} Project data:`, data);
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">Projects Management</h1>
                        <p className="text-gray-600 font-sans">View and manage projects categorized by building use.</p>
                    </div>

                    {/* Action Buttons Group */}
                    <div className="flex space-x-3">
                      {/*  <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                        <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 DYNAMIC ADD BUTTON: Triggers Modal */}
                        <button
                            onClick={() => setIsModalOpen(true)} // <-- STATE CHANGE: Opens the modal
                            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6 overflow-x-auto pb-1">
                    {PROJECT_TYPES.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path}
                            className={`
                                py-2 px-3 text-base font-semibold transition-colors duration-150 relative whitespace-nowrap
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
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleFormSubmit}
                    // Pass the active type for context within the form
                    projectType={activeType} 
                />
            )}
        </div>
    );
};

export default ProjectsMasterPage;