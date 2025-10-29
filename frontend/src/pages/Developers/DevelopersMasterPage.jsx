import React, { useState, useMemo } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';

// --- IMPORT ALL SPECIALIZED MODAL COMPONENTS ---
// NOTE: You must create these four files in your src/components/dev-forms/ directory.
import CorporateDevFormModal from '../../components/developer/CorporateDevFormModal';
import CoworkingDevFormModal from '../../components/developer/CoworkingDevFormModal';
import WarehouseDevFormModal from '../../components/developer/WarehouseDevFormModal';
import MallDevFormModal from '../../components/developer/MallDevFormModal';


const DEVELOPER_TYPES = [
    { label: "Corporate Developers", path: "corporate", addButton: "+ Add Corp Dev", count: 0, modal: CorporateDevFormModal },
    { label: "Coworking Developers", path: "coworking", addButton: "+ Add Cowork Dev", count: 0, modal: CoworkingDevFormModal },
    { label: "Warehouse Developers", path: "warehouse", addButton: "+ Add Warehouse Dev", count: 0, modal: WarehouseDevFormModal },
    { label: "Mall Developers", path: "mall", addButton: "+ Add Mall Dev", count: 0, modal: MallDevFormModal },
];

const DevelopersMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 
    
    const location = useLocation();
    const activeType = location.pathname.split('/').filter(Boolean).pop();
    // Default to 'corporate' config if URL is just /developers
    const currentConfig = DEVELOPER_TYPES.find(type => type.path === activeType) || DEVELOPER_TYPES[0];

    const handleFormSubmit = (data) => {
        console.log(`Submitting ${data.developerType} data:`, data);
        setIsModalOpen(false);
    };

    // Determine which Modal Component to render based on the active tab
    const CurrentModalComponent = currentConfig.modal;

    return (
        <div className="space-y-6">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">Developers Management</h1>
                        <p className="text-gray-600 font-sans">Manage development partners across specialized segments.</p>
                    </div>

                    {/* Action Buttons Group */}
                    <div className="flex space-x-3">
                        <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                        <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 ADD BUTTON: Triggers the Modal */}
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6">
                    {DEVELOPER_TYPES.map((type) => (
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
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleFormSubmit}
                    // Pass the type for logging/context inside the form
                    developerType={currentConfig.path} 
                />
            )}
        </div>
    );
};

export default DevelopersMasterPage;