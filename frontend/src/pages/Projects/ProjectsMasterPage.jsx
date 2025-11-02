import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus, LayoutList, Loader, TrendingUp, Building, Factory, ShoppingBag, Briefcase } from 'lucide-react'; // Added icons for better visuals

// --- IMPORT ALL SPECIALIZED PROJECT MODAL COMPONENTS ---
import CorporateProjFormModal from '../../components/projects/CorporateProjFormModal';
import CoworkingProjFormModal from '../../components/projects/CoworkingProjFormModal';
import WarehouseProjFormModal from '../../components/projects/WarehouseProjFormModal';
import RetailMallProjFormModal from '../../components/projects/RetailMallProjFormModal';


// Base API URL for fetching counts
const API_BASE_URL = 'http://localhost:5000/api/projects';

// Configuration MUST match backend discriminator values (ProjectCorporateOffice, etc.)
const STATIC_PROJECT_CONFIG = [
    { label: "Corporate Buildings", path: "corporate", addButton: "New Corp Project", count: 0, type: 'ProjectCorporateOffice', icon: Building, modal: CorporateProjFormModal },
    { label: "Coworking Spaces", path: "coworking", addButton: "New Cowork Project", count: 0, type: 'ProjectCoworking', icon: Briefcase, modal: CoworkingProjFormModal },
    { label: "Warehouses", path: "warehouses", addButton: "New Warehouse Project", count: 0, type: 'ProjectWarehouse', icon: Factory, modal: WarehouseProjFormModal },
    { label: "Retail/Mall", path: "retail", addButton: "New Retail Project", count: 0, type: 'ProjectMall', icon: ShoppingBag, modal: RetailMallProjFormModal },
];

const ProjectsMasterPage = () => {
    // Memoize the base config to prevent unnecessary recreation
    const initialConfig = useMemo(() => STATIC_PROJECT_CONFIG, []);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [projectTypes, setProjectTypes] = useState(initialConfig);
    const location = useLocation();
    const [refreshKey, setRefreshKey] = useState(0); 
    const [isLoadingCounts, setIsLoadingCounts] = useState(true);

    // --- Helper to trigger refresh (passed to child/modal) ---
    const triggerRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);
    
    // --- Function to Fetch Counts by Discriminator Type (API Integration) ---
    const fetchCounts = useCallback(async () => {
        setIsLoadingCounts(true);
        try {
            const token = localStorage.getItem('userToken');
            if (!token) {
                console.warn("User token missing. Skipping project count fetch.");
                return;
            }

            // Fetch ALL project data
            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            
            if (!response.ok) {
                console.error(`Failed to fetch project counts. Status: ${response.status}`);
                return;
            }
            
            const allProjects = await response.json();
            if (!Array.isArray(allProjects)) return;
            
            // Group and count by the 'project_type' field
            const updatedTypes = initialConfig.map(typeConfig => {
                const count = allProjects.filter(project => project.project_type === typeConfig.type).length;
                return { ...typeConfig, count: count };
            });
            
            setProjectTypes(updatedTypes);

        } catch (error) {
            console.error("Error processing project counts:", error);
            setProjectTypes(initialConfig.map(t => ({...t, count: 0})));
        } finally {
            setIsLoadingCounts(false);
        }
    }, [initialConfig]); // Dependency on memoized config

    // --- Fetch Counts on Mount and After Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]); // Re-fetch counts when refreshKey changes


    // Determine active type and configuration
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const projectsIndex = pathSegments.indexOf('projects');
    // Active path is the segment after /projects/ or defaults to the first config path
    const activeTypePath = pathSegments.length > projectsIndex + 1 ? pathSegments[projectsIndex + 1] : initialConfig[0].path;

    const currentConfig = projectTypes.find(type => type.path === activeTypePath) || projectTypes[0];

    // Define CurrentModalComponent dynamically
    const CurrentModalComponent = currentConfig.modal;

    // --- Handle Successful Form Submission ---
    const handleFormSubmitSuccess = (newProjectData) => {
        // newProjectData might be undefined depending on modal implementation, alert based on config
        alert(`New project submitted/created successfully for ${currentConfig.label}!`);
        setIsModalOpen(false); // Close modal
        triggerRefresh(); // Trigger Refresh for counts and child list
    };

    return (
        <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">

            {/* 1. MASTER HEADER (Aesthetic Block - Blue/Indigo) */}
            <header className="bg-gradient-to-br from-indigo-700 to-purple-600 p-6 rounded-2xl text-white shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white bg-opacity-20 rounded-xl shadow-md">
                            <TrendingUp className="w-8 h-8 text-white" /> {/* Used TrendingUp for Project theme */}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Projects Management</h1>
                            <p className="text-indigo-100 mt-1">View and manage projects categorized by building use.</p>
                        </div>
                    </div>
                    
                    {/* Add Button - Opens the modal dynamically based on the active tab */}
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        {currentConfig && (
                            <button
                                onClick={() => setIsModalOpen(true)} // <-- Opens the modal
                                className="flex items-center justify-center w-full sm:w-auto bg-green-400 text-indigo-900 font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-green-500 transition duration-200"
                            >
                                <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area (Dynamic Tabs & Counts) */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6 overflow-x-auto pb-1">
                    {projectTypes.map((type) => {
                        const isActive = activeTypePath === type.path;
                        const Icon = type.icon || LayoutList; // Use defined icon or default
                        return (
                            <Link
                                key={type.path}
                                to={type.path}
                                className={`
                                    flex items-center py-2 px-3 text-base font-semibold transition-colors duration-150 relative whitespace-nowrap group
                                    ${isActive
                                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                                        : 'text-gray-600 hover:text-indigo-500'
                                    }
                                `}
                            >
                                <Icon size={18} className={`mr-2 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-500'}`} />
                                {type.label}
                                <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                                    {isLoadingCounts ? <Loader size={12} className="animate-spin" /> : type.count}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area (Renders the specific list page) */}
            {/* Outlet context provides refresh functions to child routes (CorporateProjectsPage, etc.) */}
            <Outlet context={{ refreshKey: refreshKey, triggerMasterRefresh: triggerRefresh }} />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                    // Pass the active type string to the modal, although the modal likely knows its own type
                    discriminatorType={currentConfig.type} 
                />
            )}
        </div>
    );
};

export default ProjectsMasterPage;