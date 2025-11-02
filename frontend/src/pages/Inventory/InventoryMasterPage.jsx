import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation, NavLink } from 'react-router-dom';
import { Plus, LayoutList, Factory, Home, ShoppingBag, Loader, Building } from 'lucide-react'; 
import { motion } from 'framer-motion';

// --- IMPORT MODALS ---
import CorporateInvFormModal from '../../components/inventory/CorporateInvFormModal';
import ManagedOfficesInvFormModal from '../../components/inventory/ManagedOfficesInvFormModal';
import WarehouseInvFormModal from '../../components/inventory/WarehouseInvFormModal';
import RetailMallInvFormModal from '../../components/inventory/RetailMallInvFormModal';

// Base API URL for fetching counts
const API_BASE_URL = 'http://localhost:5000/api/inventory';

// Configuration MUST match backend discriminator values
const INVENTORY_TYPES_CONFIG = [
    { label: "Corporate", path: "corporate", addButton: "New Corp", count: 0, type: 'InventoryCorporateBuilding', icon: Building, modal: CorporateInvFormModal },
    { label: "Managed Offices", path: "managed-offices", addButton: "New Office", count: 0, type: 'InventoryManagedOffice', icon: Home, modal: ManagedOfficesInvFormModal },
    { label: "Warehouses", path: "warehouses", addButton: "New Warehouse", count: 0, type: 'InventoryWarehouse', icon: Factory, modal: WarehouseInvFormModal },
    { label: "Retail/Mall", path: "retail", addButton: "New Retail", count: 0, type: 'InventoryRetailMall', icon: ShoppingBag, modal: RetailMallInvFormModal },
];

const InventoryMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [inventoryTypes, setInventoryTypes] = useState(INVENTORY_TYPES_CONFIG);
    const location = useLocation();
    const [refreshKey, setRefreshKey] = useState(0); 
    const [isLoadingCounts, setIsLoadingCounts] = useState(true);

    // --- Helper to trigger global refresh (passed to child) ---
    const triggerMasterRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);
    
    // --- Function to Fetch Counts by Discriminator Type ---
    const fetchCounts = useCallback(async () => {
        setIsLoadingCounts(true);
        try {
            const token = localStorage.getItem('userToken');
            if (!token) return;

            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            
            if (!response.ok) {
                 console.error(`Failed to fetch inventory counts. Status: ${response.status}`);
                 return;
            }
            
            const allInventory = await response.json();
            if (!Array.isArray(allInventory)) return;
            
            // Group and count by the 'inventory_type' field
            const updatedTypes = INVENTORY_TYPES_CONFIG.map(typeConfig => {
                 const count = allInventory.filter(item => item.inventory_type === typeConfig.type).length;
                 return { ...typeConfig, count: count };
            });
            
            setInventoryTypes(updatedTypes);

        } catch (error) {
            console.error("Error processing inventory counts:", error);
            setInventoryTypes(INVENTORY_TYPES_CONFIG.map(t => ({...t, count: 0})));
        } finally {
            setIsLoadingCounts(false);
        }
    }, []);


    // --- Fetch Counts on Mount and After Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]); // Re-fetch counts when refreshKey changes


    // Determine active type and config
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const inventoryIndex = pathSegments.indexOf('inventory');
    // Find if we are on a list page or an edit page
    const isListPage = pathSegments.length === inventoryIndex + 2 && !pathSegments[inventoryIndex + 1].startsWith('edit-');

    const activeTypePath = isListPage 
        ? pathSegments[inventoryIndex + 1] 
        : INVENTORY_TYPES_CONFIG[0].path; // Default to first tab if on edit page

    const currentConfig = inventoryTypes.find(type => type.path === activeTypePath) || inventoryTypes[0];

    const CurrentModalComponent = currentConfig?.modal; 

    // --- Handle Successful Form Submission ---
    const handleFormSubmitSuccess = () => {
        alert("New Inventory item submitted/created successfully!");
        setIsModalOpen(false); // Close modal
        triggerMasterRefresh(); // Trigger Refresh for counts and child list
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">

            {/* 1. Master Header (Aesthetic Block) */}
            <header className="bg-gradient from-green-600 to-teal-700 p-6 rounded-2xl text-black shadow-xl">
                 <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg- bg-opacity-20 rounded-xl shadow-md">
                            <ShoppingBag className="w-8 h-8 text-black" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
                            <p className="text-black-100 mt-1">Track available commercial spaces by sector.</p>
                        </div>
                    </div>
                    
                    {/* Add Button - Only show on list pages */}
                    {isListPage && (
                        <div className="flex-shrink-0 w-full sm:w-auto">
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center justify-center w-full sm:w-auto bg-white text-green-600 font-semibold py-2.5 px-6 rounded-lg shadow-md hover:bg-gray-100 transition duration-200"
                            >
                                <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* 2. Tab Navigation Area - Only show on list pages */}
            {isListPage && (
                <div className="bg-white p-2 sm:p-3 rounded-lg shadow border border-gray-200">
                    <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-1">
                        {inventoryTypes.map((type) => {
                            const Icon = type.icon;
                            const isActive = activeTypePath === type.path;
                            return (
                                <NavLink
                                    key={type.path}
                                    to={type.path}
                                    className={`
                                        flex items-center py-3 px-3 sm:px-4 text-sm sm:text-base font-semibold border-b-2 transition-colors duration-200 whitespace-nowrap group
                                        ${isActive
                                            ? 'text-indigo-600 border-indigo-500 bg-indigo-50'
                                            : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-gray-300 hover:bg-gray-50'
                                        }
                                    `}
                                >
                                    <Icon size={18} className={`mr-2 ${isActive ? 'text-indigo-500' : 'text-gray-400 group-hover:text-gray-500'}`} />
                                    {type.label}
                                    <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                                        {isLoadingCounts ? <Loader size={12} className="animate-spin" /> : type.count}
                                    </span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>
            )}
            
            {/* 3. Dynamic Content Area */}
            <Outlet context={{ refreshKey: refreshKey, triggerMasterRefresh: triggerMasterRefresh }} />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                    discriminatorType={currentConfig.type} 
                />
            )}
        </motion.div>
    );
};

export default InventoryMasterPage;