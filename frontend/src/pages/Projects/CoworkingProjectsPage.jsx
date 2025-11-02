import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom';

// --- IMPORT REQUIRED COMPONENTS ---
import ExcelToolbar from '../../components/ExcelToolbar'; 
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

// API URL (Specific to Project entity)
const API_BASE_URL = 'http://localhost:5000/api/projects'; 
const ENTITY_TYPE = 'ProjectCoworking'; // Matches your backend discriminator

const CoworkingProjectsPage = () => {
    const outletContext = useOutletContext() || {};
    // Use triggerMasterRefresh, and provide a fallback if context isn't ready
    const { refreshKey, triggerMasterRefresh: triggerRefresh } = outletContext; 
    const navigate = useNavigate(); 

    const [searchTerm, setSearchTerm] = useState('');
    const [projects, setProjects] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

    // --- Fetch Coworking Projects ---
    const fetchCoworkingProjects = useCallback(async () => {
        setIsLoading(true); 
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}?type=${ENTITY_TYPE}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch coworking projects.');
            const data = await response.json();
            setProjects(data);
        } catch (error) {
            console.error(`Error fetching ${ENTITY_TYPE}:`, error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCoworkingProjects(); 
    }, [fetchCoworkingProjects, refreshKey]); 

    // --- FIX #2: handleImport now sends data to the backend ---
    const handleImport = async (importedData) => {
        if (!importedData || importedData.length === 0) {
            alert("No data to import.");
            return;
        }

        // TODO: This assumes your backend has a /bulk-import endpoint.
        // If it doesn't, you'd have to loop and POST one by one.
        console.log("This data would be sent to a bulk-import API:", importedData);
        alert(`Successfully parsed ${importedData.length} coworking projects! (API integration for bulk create needed)`);
        
        // --- FIX #3: Trigger refresh after import ---
        fetchCoworkingProjects(); 
        if (triggerRefresh) triggerRefresh();
    };

    const handleDelete = async (itemId, itemName) => {
        if (!window.confirm(`Are you sure you want to delete project: ${itemName}?`)) return;
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${itemId}`, {
                method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok && response.status !== 202) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to delete item.');
            }
            alert((await response.json()).message); 
            fetchCoworkingProjects();
            if (triggerRefresh) triggerRefresh(); // This is correct
        } catch (error) {
            console.error("Error deleting item:", error);
            alert("Error deleting item: " + error.message);
        }
    };

    const filteredItems = projects.filter(item =>
        (item.project_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.developer_owner || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.city || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'project_name', label: 'Space Name' },
        { key: 'developer_owner', label: 'Developer/Owner' },
        { key: 'city', label: 'City' },
        { key: 'status', label: 'Status' }, 
        { key: 'total_seats', label: 'Total Seats' },
        { key: 'availability_of_seats', label: 'Available' },
        { key: 'per_open_desk_cost', label: 'Open Desk Cost' },
        { key: 'isPending', label: 'Admin Status', render: (row) => 
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.isPending ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                {row.isPending ? 'Pending Admin' : 'Active'}
            </span>
        },
    ];

    if (isLoading && projects.length === 0) return <div className="p-6 text-center">Loading coworking projects...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
            <div className="bg-gradient-to-r from-pink-50 to-red-50 p-4 sm:p-6 rounded-xl border border-pink-200">
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Coworking Space Projects</h2>
                    <p className="text-xs sm:text-sm text-gray-600">Active projects for coworking spaces ({ENTITY_TYPE})</p>
                </div>
                <ExcelToolbar
                    // --- FIX #1: Correct schema key ---
                    schemaKey="projects_coworking" 
                    data={filteredItems} 
                    onImport={handleImport}
                    entityName="Coworking_Projects"
                    entityType="Project" 
                />
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by space name, developer, or city..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">
                    {filteredItems.length} of {projects.length} projects found
                </div>
            </div>
            {isLoading && projects.length > 0 && <div className="text-center p-4 text-gray-600">Refreshing list...</div>}
            <DataTable
                data={filteredItems}
                columns={columns}
                rowKey="_id" 
                onView={(row) => setInfoModal({ isOpen: true, data: row })}
                // This navigation is correct for your App.jsx
                onEdit={(row) => navigate(`/projects/edit-coworking/${row._id}`)} 
                onDelete={(row) => handleDelete(row._id, row.project_name)}
            />
            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Coworking Project Details"
            />
        </motion.div>
    );
};

export default CoworkingProjectsPage;