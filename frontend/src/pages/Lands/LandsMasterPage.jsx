import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'; 
import { motion } from 'framer-motion';
import { Plus, LayoutList, MapPin, Loader, Search } from 'lucide-react'; 

// --- IMPORT NECESSARY COMPONENTS FOR DIRECT RENDERING ---
import ExcelToolbar from '../../components/ExcelToolbar'; 
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal'; 

const API_BASE_URL = 'http://localhost:5000/api/land';

const LandsMasterPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [lands, setLands] = useState([]); 
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const [refreshKey, setRefreshKey] = useState(0); 

    // --- Data Fetching Logic ---
    const fetchLandsData = useCallback(async () => {
        setIsLoadingData(true);
        try {
            const token = localStorage.getItem('userToken');
            if (!token) return;

            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            
            if (!response.ok) {
                 throw new Error((await response.json()).message || 'Failed to fetch land data.');
            }
            
            setLands(await response.json());

        } catch (error) {
            console.error("Error fetching land data:", error);
        } finally {
             setIsLoadingData(false);
        }
    }, []);

    useEffect(() => {
        // Fetch data only if we are on the list view routes
        if (location.pathname.endsWith('/lands') || location.pathname.endsWith('/lands/all')) {
            fetchLandsData();
        }
    }, [fetchLandsData, refreshKey, location.pathname]); 
    
    // --- Handlers ---
    const handleEdit = (row) => { navigate(`/lands/edit/${row._id}`); };
    
    // FIX: Accepts row object and extracts ID/Name
    const handleDelete = async (row) => {
        const landId = row._id;
        const landName = row.land_parcel_name;

        if (!window.confirm(`Are you sure you want to delete land parcel: ${landName}?`)) return;
        
        if (typeof landId !== 'string') {
            console.error("Delete failed: ID is missing or invalid.", row);
            alert("Delete failed: Invalid parcel identifier.");
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${landId}`, {
                method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok && response.status !== 202) throw new Error((await response.json()).message || 'Failed to delete parcel.');
            
            alert((await response.json()).message); 
            setRefreshKey(prevKey => prevKey + 1); // Trigger re-fetch for list update
        } catch (error) {
            console.error("Error deleting parcel:", error);
            alert("Error deleting parcel: " + error.message);
        }
    };

    const filteredLands = lands.filter(land =>
        (land.land_parcel_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (land.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (land.zone || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'land_parcel_name', label: 'Parcel Name' },
        { key: 'zone', label: 'Zone' },
        { key: 'city', label: 'City' },
        { key: 'area', label: 'Area' },
        { key: 'title', label: 'Title' },
        { key: 'road_width', label: 'Road Width' },
        { key: 'isPending', label: 'Status', render: (row) => row.isPending ? 'Pending Admin' : 'Active' },
    ];
    
    const totalCount = lands.length;
    const isListView = location.pathname.endsWith('/lands') || location.pathname.endsWith('/lands/all');

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">

            {/* 1. MASTER HEADER (Static Content) */}
            <header className="bg-gradient-to-br from-teal-600 to-green-700 p-6 rounded-2xl text-white shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-light-blue bg-opacity-20 rounded-xl shadow-md">
                             <MapPin className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Lands & Property Management</h1>
                            <p className="text-teal-200 mt-1">Manage all land assets and potential development sites.</p>
                        </div>
                    </div>
                    
                    {/* Add Button - Navigates to NewLandPage */}
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        <Link
                            to="/lands/new" 
                            className="flex items-center justify-center w-full sm:w-auto bg-indigo-600 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md hover:bg-indigo-700 transition duration-200"
                        >
                            <Plus size={18} className="mr-2" />Add New Property
                        </Link>
                    </div>
                </div>
            </header>

            {/* 2. TAB NAVIGATION AREA */}
            <div className="bg-white p-2 sm:p-3 rounded-lg shadow border border-gray-200">
                <nav className="flex flex-wrap -mb-px">
                    <Link
                        to="all"
                        className={`
                            flex items-center py-3 px-3 sm:px-4 text-base font-semibold border-b-2 transition-colors duration-200 rounded-t-md group
                            ${isListView
                                ? 'border-teal-500 text-teal-600 bg-teal-50' 
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                            }
                        `}
                    >
                        <LayoutList size={18} className={`mr-2 ${isListView ? 'text-teal-500' : 'text-gray-400'}`} />
                        All Properties
                        <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isListView ? 'bg-teal-200 text-teal-800' : 'bg-gray-200 text-gray-700'}`}>
                            {isLoadingData ? <Loader size={12} className="animate-spin" /> : totalCount}
                        </span>
                    </Link>
                </nav>
            </div>
            
            {/* 3. CRITICAL: CONDITIONAL RENDERING OF LIST OR OUTLET */}
            {isListView ? (
                // Render the List View (DataTable, Toolbar, Search)
                <>
                    <ExcelToolbar 
                        schemaKey="land" 
                        data={filteredLands} 
                        onImport={() => alert("Import functionality coming soon for Land.")} 
                        entityName="Land_Properties" 
                        entityType="Land" 
                    />

                    {/* Search Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                        <div className="relative flex-1">
                            <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                            <input type="text" placeholder="Search by name, city, or zone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">
                            {filteredLands.length} of {totalCount} properties found
                        </div>
                    </div>

                    <DataTable
                        data={filteredLands}
                        columns={columns}
                        rowKey="_id" 
                        onView={(row) => setInfoModal({ isOpen: true, data: row })}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </>
            ) : (
                // Render the nested route component (NewLandPage or EditLandPage)
                <Outlet context={{ triggerMasterRefresh: () => setRefreshKey(k => k + 1) }} />
            )}

            {/* Modal Components */}
            <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="Land Property Details" />
        </motion.div>
    );
};

export default LandsMasterPage;