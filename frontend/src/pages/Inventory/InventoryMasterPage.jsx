import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';

// --- IMPORT ALL SPECIALIZED INVENTORY MODAL COMPONENTS ---
import CorporateInvFormModal from '../../components/inventory/CorporateInvFormModal';
import ManagedOfficesInvFormModal from '../../components/inventory/ManagedOfficesInvFormModal';
import WarehouseInvFormModal from '../../components/inventory/WarehouseInvFormModal';
import RetailMallInvFormModal from '../../components/inventory/RetailMallInvFormModal';


const INVENTORY_TYPES = [
    { label: "Corporate Buildings", path: "corporate", addButton: "+ New Corp Stock", count: 0, modal: CorporateInvFormModal },
    { label: "Managed Offices", path: "managed-offices", addButton: "+ New Office Stock", count: 0, modal: ManagedOfficesInvFormModal },
    { label: "Warehouses", path: "warehouses", addButton: "+ New Warehouse Stock", count: 0, modal: WarehouseInvFormModal },
    { label: "Retail/Mall", path: "retail", addButton: "+ New Retail Stock", count: 0, modal: RetailMallInvFormModal },
];

const InventoryMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 
    
    const location = useLocation();
    // Get the active path segment (e.g., 'corporate', 'managed-offices')
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const activeType = pathSegments.pop() || 'corporate';
    
    // Find the configuration for the active tab (defaults to the first type if not found)
    const currentConfig = INVENTORY_TYPES.find(type => type.path === activeType) || INVENTORY_TYPES[0];

    const handleFormSubmit = (data) => {
        console.log(`Submitting new ${data.type} inventory item:`, data);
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
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">Inventory Management</h1>
                        <p className="text-gray-600 font-sans">Track stock and materials categorized by project type.</p>
                    </div>

                    {/* Action Buttons Group */}
                    <div className="flex space-x-3">
                      {/*  <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                        <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 Dynamic Add Button: Opens Modal */}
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
                <nav className="flex space-x-6 overflow-x-auto pb-1">
                    {INVENTORY_TYPES.map((type) => (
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
                    inventoryType={activeType} 
                />
            )}
        </div>
    );
};

export default InventoryMasterPage;