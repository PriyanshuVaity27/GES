import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus, Users2 as UsersIcon, Briefcase, Building, Home, Factory, Loader2, AlertTriangle } from 'lucide-react'; 

// --- IMPORT ALL SPECIALIZED MODAL COMPONENTS ---
import CorporateDevFormModal from '../../components/developer/CorporateDevFormModal';
import CoworkingDevFormModal from '../../components/developer/CoworkingDevFormModal';
import WarehouseDevFormModal from '../../components/developer/WarehouseDevFormModal';
import MallDevFormModal from '../../components/developer/MallDevFormModal';

// API Endpoint for fetching all data to count
const API_BASE_URL = 'http://localhost:5000/api/developers';

// Configuration MUST match backend Mongoose discriminator values exactly.
const DEVELOPER_TYPES_CONFIG = [
    { label: "Corporate Developers", path: "corporate", addButton: "Add Corporate Dev", count: 0, type: 'Corporate', modal: CorporateDevFormModal, icon: Building },
    { label: "Coworking Developers", path: "coworking", addButton: "Add Coworking Dev", count: 0, type: 'Coworking', modal: CoworkingDevFormModal, icon: UsersIcon },
    { label: "Warehouse Developers", path: "warehouse", addButton: "Add Warehouse Dev", count: 0, type: 'Warehouse', modal: MallDevFormModal, icon: Factory },
    { label: "Mall Developers", path: "mall", addButton: "Add Mall Dev", count: 0, type: 'Mall', modal: WarehouseDevFormModal, icon: Home },
];


const DevelopersMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [developerTypes, setDeveloperTypes] = useState(DEVELOPER_TYPES_CONFIG);
    const [refreshKey, setRefreshKey] = useState(0); 
    const [isLoading, setIsLoading] = useState(true); // NEW: Loading state
    const [error, setError] = useState(null); // NEW: Error state
    const location = useLocation();
    
    // --- Helper to trigger global refresh (Lifts state up) ---
    const triggerRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);

    // --- NEW: Centralized Fetcher for Token and Error Handling ---
    const authenticatedFetch = useCallback(async (url, options = {}) => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            // Handle unauthorized access (e.g., redirect to login)
            throw new Error("Authentication token not found.");
        }

        const defaultHeaders = { 'Authorization': `Bearer ${token}` };
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...defaultHeaders,
                    ...options.headers,
                },
            });

            if (!response.ok) {
                const errorText = await response.text();
                // Throw an error with status and message for controller to handle
                throw new Error(errorText || `API error with status ${response.status}`);
            }

            return response.json();

        } catch (err) {
            console.error("API Fetch Error:", err);
            throw err;
        }
    }, []);


    // --- Function to Fetch Counts from API (GET /api/developers) ---
    const fetchCounts = useCallback(async () => {
        setIsLoading(true); // Start loading
        setError(null);    // Clear previous error
        try {
            // Use the new centralized fetcher
            const allDevelopers = await authenticatedFetch(API_BASE_URL);
            
            if (!Array.isArray(allDevelopers)) {
                throw new Error("API did not return a list of developers.");
            }

            // Calculates counts based on the Mongoose discriminator key ('developer_type')
            const updatedTypes = DEVELOPER_TYPES_CONFIG.map(typeConfig => {
                const count = allDevelopers.filter(dev => dev.developer_type === typeConfig.type).length;
                return { ...typeConfig, count: count };
            });
            setDeveloperTypes(updatedTypes);
            
        } catch (err) {
            setError(err.message || "Failed to load developer counts.");
        } finally {
            setIsLoading(false); // Stop loading
        }
    }, [authenticatedFetch]); // Dependency on authenticatedFetch

    // --- Fetch Counts on Mount and After Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]);

    // Determine active type from URL and find config
    const pathSegment = location.pathname.split('/').filter(Boolean).pop();
    const currentConfig = developerTypes.find(type => type.path === pathSegment) || developerTypes[0];

    // --- Handles Form Submission Success ---
    const handleFormSubmitSuccess = () => {
        setIsModalOpen(false);
        triggerRefresh(); // Triggers child list refresh
        // fetchCounts() is called in useEffect when refreshKey changes
    };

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
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 font-sans tracking-tight">Developers Management</h1>
                            <p className="text-sm text-gray-500 font-sans mt-1">Manage development partners across specialized segments.</p>
                        </div>
                    </div>

                    {/* Add Button: Triggers the Modal */}
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center justify-center w-full sm:w-auto bg-indigo-600 text-white font-bold py-2.5 px-5 rounded-lg shadow-lg hover:bg-indigo-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                            disabled={isLoading} // Disable while loading
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* ERROR AND LOADING FEEDBACK */}
            {error && (
                <div className="flex items-center p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg" role="alert">
                    <AlertTriangle size={20} className="mr-2 flex-shrink-0" />
                    <p className="font-medium">Error: {error}</p>
                </div>
            )}
            
            {/* 2. Tab Navigation Area */}
            <div className="bg-white p-2 rounded-lg shadow border border-gray-200">
                <nav className="flex flex-wrap -mb-px">
                    {developerTypes.map((type) => {
                         const Icon = type.icon || Briefcase;
                         const isActive = pathSegment === type.path;
                         return (
                            <Link
                                key={type.path}
                                to={type.path}
                                className={`
                                    flex items-center py-3 px-3 sm:px-4 text-sm sm:text-base font-semibold border-b-2 transition-colors duration-200 whitespace-nowrap mr-1 mb-1 sm:mr-2 sm:mb-0 rounded-t-md group
                                    ${isActive
                                        ? 'border-indigo-500 text-indigo-600 bg-indigo-50' 
                                        : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-gray-300 hover:bg-gray-50'
                                    }
                                `}
                            >
                                <Icon size={18} className="mr-2" />
                                {type.label}
                                <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                                    {isLoading ? <Loader2 size={12} className="animate-spin" /> : type.count}
                                </span>
                            </Link>
                         )
                    })}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area (Pass context for state sharing) */}
            {/* Pass the loading state to children so they can show skeleton loaders */}
            <Outlet context={{ refreshKey, triggerRefresh, fetchCounts, authenticatedFetch, masterIsLoading: isLoading }} />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                    // Pass the Mongoose discriminator type and the fetcher helper to the modal
                    discriminatorType={currentConfig.type} 
                    authenticatedFetch={authenticatedFetch} // Pass the API helper for form submission
                />
            )}
        </div>
    );
};

export default DevelopersMasterPage;