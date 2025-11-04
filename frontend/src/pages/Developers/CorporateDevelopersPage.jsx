import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2, Edit } from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom';

// --- IMPORT REQUIRED COMPONENTS ---
import ExcelToolbar from '../../components/ExcelToolbar'; 
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

// API URL (Specific to DeveloperCompany entity)
const API_BASE_URL = 'http://localhost:5000/api/developers'; 
const ENTITY_TYPE = 'Corporate'; // CRITICAL: Matches Mongoose discriminator key 'Corporate'

const CorporateDevelopersPage = () => {
    // CRITICAL FIX: Destructure required context keys, including the new helper
    const outletContext = useOutletContext() || {};
    const { refreshKey, triggerRefresh, fetchCounts, authenticatedFetch, masterIsLoading } = outletContext;
    const navigate = useNavigate(); 

    const [searchTerm, setSearchTerm] = useState('');
    const [companies, setCompanies] = useState([]); 
    // Use masterIsLoading to avoid redundant loading, but maintain local state for initial/refresh load
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

    // --- Fetch Corporate Developer Companies (Using authenticatedFetch) ---
    const fetchCorporateDevelopers = useCallback(async () => {
        setIsLoading(true); 
        console.log("Fetching Corporate Developer Companies..."); 
        try {
            if (!authenticatedFetch) return;

            // API Call: GET /api/developers?type=Corporate
            const data = await authenticatedFetch(`${API_BASE_URL}?type=${ENTITY_TYPE}`);
            
            setCompanies(data);

        } catch (error) {
            console.error("Error fetching corporate developers:", error);
            // Error handling should be managed by the Master Page's error state
        } finally {
            setIsLoading(false);
        }
    }, [authenticatedFetch]); // Dependency on the context function

    // --- Data Fetch Effect: Re-runs on mount and when refreshKey changes ---
    useEffect(() => {
        // Only run if the helper is available
        if (authenticatedFetch) {
             fetchCorporateDevelopers(); 
        }
    }, [fetchCorporateDevelopers, refreshKey, authenticatedFetch]); 

    // --- Handle Import Completion (Triggers re-fetch) ---
    const handleImport = (importedData) => {
        alert(`Successfully parsed ${importedData.length} corporate developer companies! Re-fetching data.`);
        fetchCorporateDevelopers(); 
        if (fetchCounts) fetchCounts(); 
    };

    // --- Handle Deletion (Accounts for Admin 200 vs Employee 202) ---
    const handleDelete = async (companyId, companyName) => {
        if (!window.confirm(`Are you sure you want to delete company: ${companyName}?`)) {
            return;
        }
        try {
            if (!authenticatedFetch) return;
            
            // authenticatedFetch will throw an error if the status is not ok (e.g., 403, 404, 500)
            const response = await fetch(`${API_BASE_URL}/${companyId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('userToken')}` }
            });

            // CRITICAL FIX: Handle the successful 202 (Pending) status
            const isPending = response.status === 202;
            const result = await response.json();
            
            if (!response.ok && !isPending) {
                // If it's a 4xx or 5xx that wasn't caught by a general fetch helper
                throw new Error(result.message || 'Failed to delete company.');
            }

            alert(isPending ? result.message : 'Company deleted successfully.'); 
            fetchCorporateDevelopers(); // Re-fetch to update the list
            if (fetchCounts) fetchCounts(); // Refresh master counts

        } catch (error) {
            console.error("Error deleting company:", error);
            alert("Error deleting company: " + (error.message || "An unknown error occurred."));
        }
    };

    // --- Handle Edit Navigation ---
    const handleEdit = (row) => {
        navigate(`/developers/edit-corporate/${row._id}`);
    };

    // --- Filtering Logic (Unchanged) ---
    const filteredCompanies = companies.filter(company =>
        (company.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.email_id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.head_office_city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.grade || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- DataTable Columns (Mapped to your model fields) ---
    const columns = [
        { key: 'name', label: 'Company Name' },
        { key: 'common_contact', label: 'Contact No.' },
        { key: 'grade', label: 'Grade' },
        { key: 'no_of_buildings', label: 'Bldgs Count' }, // Specific to CorporateDev
        { key: 'head_office_city', label: 'City' },
        { key: 'is_pending', label: 'Status', render: (row) => // CRITICAL FIX: Use is_pending field
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.is_pending ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                {row.is_pending ? 'Pending Admin' : 'Active'}
            </span>
        },
    ];

    if ((isLoading || masterIsLoading) && companies.length === 0) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin mr-3" size={32} /> <p>Loading corporate developer companies...</p></div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
            <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-4 sm:p-6 rounded-xl border border-teal-200">
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Corporate Developers</h2>
                    <p className="text-xs sm:text-sm text-gray-600">List of corporate building developers (Type: {ENTITY_TYPE})</p>
                </div>
                <ExcelToolbar
                    schemaKey="developers_corporate" 
                    data={filteredCompanies} 
                    onImport={handleImport}
                    entityName="Corporate_Developers"
                    entityType="DeveloperCompany" 
                />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search corporate developers by name, city, or grade..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">
                    {filteredCompanies.length} of {companies.length} companies found
                </div>
            </div>

            {isLoading && companies.length > 0 && <div className="text-center p-4 text-gray-600">Refreshing list...</div>}
            <DataTable
                data={filteredCompanies}
                columns={columns}
                rowKey="_id" 
                onView={(row) => setInfoModal({ isOpen: true, data: row })}
                onEdit={handleEdit} 
                onDelete={(row) => handleDelete(row._id, row.name)}
            />

            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Corporate Developer Company Details"
            />
        </motion.div>
    );
};

export default CorporateDevelopersPage;