import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus, Users2 as UsersIcon } from 'lucide-react'; 

// --- IMPORT ALL SPECIALIZED MODAL COMPONENTS ---
import CorporateDevFormModal from '../../components/developer/CorporateDevFormModal';
import CoworkingDevFormModal from '../../components/developer/CoworkingDevFormModal';
import WarehouseDevFormModal from '../../components/developer/WarehouseDevFormModal';
import MallDevFormModal from '../../components/developer/MallDevFormModal';

// API Endpoint for fetching all data to count
const API_BASE_URL = 'http://localhost:5000/api/developers';

// Configuration MUST match backend discriminator values ('DevCompanyCorporate', etc.)
const DEVELOPER_TYPES_CONFIG = [
    { label: "Corporate Developers", path: "corporate", addButton: "Add Corp Dev", count: 0, type: 'DevCompanyCorporate', modal: CorporateDevFormModal },
    { label: "Coworking Developers", path: "coworking", addButton: "Add Cowork Dev", count: 0, type: 'DevCompanyCoworking', modal: CoworkingDevFormModal },
    { label: "Warehouse Developers", path: "warehouse", addButton: "Add Warehouse Dev", count: 0, type: 'DevCompanyWarehouse', modal: WarehouseDevFormModal },
    { label: "Mall Developers", path: "mall", addButton: "Add Mall Dev", count: 0, type: 'DevCompanyMall', modal: MallDevFormModal },
];


const DevelopersMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [developerTypes, setDeveloperTypes] = useState(DEVELOPER_TYPES_CONFIG); // State for counts
    const [refreshKey, setRefreshKey] = useState(0); // Key to trigger child list refresh
    const location = useLocation();
    
    // --- Helper to trigger global refresh (passed to child/modal) ---
    const triggerRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);

    // --- Function to Fetch Counts from API ---
    const fetchCounts = useCallback(async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) return;

            // Fetch ALL developer data (RBAC filtered on backend)
            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) return;

            const allDevelopers = await response.json();
            if (!Array.isArray(allDevelopers)) return;

            // Calculate counts based on the 'company_type' field
            const updatedTypes = DEVELOPER_TYPES_CONFIG.map(typeConfig => {
                const count = allDevelopers.filter(dev => dev.company_type === typeConfig.type).length;
                return { ...typeConfig, count: count };
            });
            setDeveloperTypes(updatedTypes);

        } catch (error) {
            console.error("Error fetching developer counts:", error);
        }
    }, []);

    // --- Fetch Counts on Mount and After Manual Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]); // RefreshKey ensures counts update after a successful POST

    // Determine active type from URL and find config
    const pathSegment = location.pathname.split('/').filter(Boolean).pop();
    const currentConfig = developerTypes.find(type => type.path === pathSegment) || developerTypes[0];

    // --- Handle Successful Form Submission ---
    const handleFormSubmitSuccess = () => {
        setIsModalOpen(false); // Close modal
        triggerRefresh(); // Trigger list and count re-fetch
    };

    // Determine which Modal Component to render based on the active tab
    const CurrentModalComponent = currentConfig.modal;

    return (
        <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-md">
                            <UsersIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 font-sans tracking-tight">
                                Developers Management
                            </h1>
                            <p className="text-sm text-gray-500 font-sans mt-1">
                                Manage development partners across specialized segments.
                            </p>
                        </div>
                    </div>

                    {/* Add Button: Triggers the Modal */}
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center justify-center w-full sm:w-auto bg-indigo-600 text-white font-bold py-2.5 px-5 rounded-lg shadow-lg hover:bg-indigo-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area */}
            <div className="bg-white p-2 rounded-lg shadow border border-gray-200">
                <nav className="flex flex-wrap -mb-px">
                    {developerTypes.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path}
                            className={`
                                flex items-center py-3 px-3 sm:px-4 text-sm sm:text-base font-semibold border-b-2 transition-colors duration-200 whitespace-nowrap mr-1 mb-1 sm:mr-2 sm:mb-0 rounded-t-md group
                                ${pathSegment === type.path
                                    ? 'border-indigo-500 text-indigo-600 bg-indigo-50' 
                                    : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-gray-300 hover:bg-gray-50'
                                }
                            `}
                        >
                            {type.label}
                            {/* Display count badge */}
                            <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${pathSegment === type.path ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                                {type.count}
                            </span>
                        </Link>
                    ))}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area (Pass context) */}
            <Outlet context={{ refreshKey: refreshKey, triggerRefresh: triggerRefresh }} />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                />
            )}
        </div>
    );
};

export default DevelopersMasterPage;