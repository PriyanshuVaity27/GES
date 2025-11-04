import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus, Building, Factory, ShoppingBag, Users2 as UsersIcon } from 'lucide-react'; 

// --- IMPORT ALL SPECIALIZED MODAL COMPONENTS (Assumed) ---
import CorporateProjFormModal from '../../components/projects/CorporateProjFormModal';
import CoworkingProjFormModal from '../../components/projects/CoworkingProjFormModal';
import WarehouseProjFormModal from '../../components/projects/WarehouseProjFormModal';
import RetailMallProjFormModal from '../../components/projects/RetailMallProjFormModal';

// API Endpoint for fetching all data to count
const API_BASE_URL = 'http://localhost:5000/api/projects';

// CRITICAL: Configuration MUST match backend Mongoose discriminator values exactly.
const PROJECT_TYPES_CONFIG = [
    { label: "Corporate Projects", path: "corporate", addButton: "Add Corporate Project", count: 0, type: 'Corporate', modal: CorporateProjFormModal, icon: Building },
    { label: "Coworking Projects", path: "coworking", addButton: "Add Coworking Project", count: 0, type: 'Coworking', modal: CoworkingProjFormModal, icon: UsersIcon },
    { label: "Warehouse Projects", path: "warehouses", addButton: "Add Warehouse Project", count: 0, type: 'Warehouse', modal: WarehouseProjFormModal, icon: Factory },
    { label: "Retail/Mall Projects", path: "retail", addButton: "Add Retail Project", count: 0, type: 'RetailMall', modal: RetailMallProjFormModal, icon: ShoppingBag },
];


const ProjectsMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [projectTypes, setProjectTypes] = useState(PROJECT_TYPES_CONFIG); // State for counts
    const [refreshKey, setRefreshKey] = useState(0); // Key to trigger child list refresh
    const location = useLocation();
    
    // --- Helper to trigger global refresh (Lifts state up) ---
    const triggerRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);

    // --- Function to Fetch Counts from API (GET /api/projects) ---
    const fetchCounts = useCallback(async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) return;

            // Fetch ALL project data (RBAC filtered on backend)
            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) return;

            const allProjects = await response.json();
            if (!Array.isArray(allProjects)) return;

            // Calculates counts based on the Mongoose discriminator key ('project_type')
            const updatedTypes = PROJECT_TYPES_CONFIG.map(typeConfig => {
                // CRITICAL: Uses the Mongoose discriminator field 'project_type'
                const count = allProjects.filter(project => project.project_type === typeConfig.type).length;
                return { ...typeConfig, count: count };
            });
            setProjectTypes(updatedTypes);

        } catch (error) {
            console.error("Error fetching project counts:", error);
        }
    }, []);

    // --- Fetch Counts on Mount and After Manual Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]); 

    // Determine active type from URL and find config
    const pathSegment = location.pathname.split('/').filter(Boolean).pop();
    const currentConfig = projectTypes.find(type => type.path === pathSegment) || projectTypes[0];

    // --- Handles Form Submission Success ---
    const handleFormSubmitSuccess = () => {
        setIsModalOpen(false); // Close modal
        triggerRefresh(); // Triggers child list refresh
        fetchCounts();    // Triggers master count refresh
    };

    const CurrentModalComponent = currentConfig.modal;

    return (
        <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-md">
                            <Building className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 font-sans tracking-tight">Project Portfolio</h1>
                            <p className="text-sm text-gray-500 font-sans mt-1">Manage all projects classified by property type.</p>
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
            <div className="bg-white p-2 rounded-lg shadow border border-gray-200 sticky top-[60px] z-10">
                <nav className="flex flex-wrap -mb-px">
                    {projectTypes.map((type) => {
                         const Icon = type.icon || Building;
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
                                    {type.count}
                                </span>
                            </Link>
                         )
                    })}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area (Pass context for state sharing) */}
            <Outlet context={{ refreshKey: refreshKey, triggerRefresh: triggerRefresh, fetchCounts: fetchCounts }} />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                    // CRITICAL: Passes the Mongoose discriminator type to the modal
                    discriminatorType={currentConfig.type} 
                />
            )}
        </div>
    );
};

export default ProjectsMasterPage;