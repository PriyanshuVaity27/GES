import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Plus } from 'lucide-react';
import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

const API_BASE_URL = 'http://localhost:5000/api/leads';

const AllLeadsPage = () => {
    // CRITICAL: Destructure context from LeadsMasterPage
    const outletContext = useOutletContext() || {};
    const { refreshKey, triggerMasterRefresh } = outletContext;

    const [searchTerm, setSearchTerm] = useState('');
    const [leads, setLeads] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const navigate = useNavigate(); 
    
    // --- Fetch All Leads (Reusable and API-connected) ---
    const fetchLeads = useCallback(async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(API_BASE_URL, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch leads.');
            const data = await response.json();
            setLeads(data);
        } catch (error) {
            console.error("Error fetching leads:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // --- useEffect: Runs on Mount and whenever Master Page triggers a refresh ---
    useEffect(() => {
        fetchLeads();
    }, [fetchLeads, refreshKey]); // Now depends on refreshKey

    const handleImport = (result) => {
        alert(`Successfully imported ${result.rowCount} leads!`);
        fetchLeads(); // Re-fetch data
        if (triggerMasterRefresh) triggerMasterRefresh(); // Update master counts
    };

    // We don't need handleLeadCreated here, as the modal is owned by the MasterPage
    // and the MasterPage triggers the refresh (fetchLeads) via refreshKey.

    // --- Handle lead DELETION ---
    const handleDelete = async (leadId) => {
        if (!window.confirm("Are you sure you want to delete this lead?")) return;

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${leadId}`, {
                method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` },
            });

            const result = await response.json();

            if (!response.ok && response.status !== 202) {
                throw new Error(result.message || 'Failed to delete lead.');
            }

            alert(result.message);
            
            // Trigger local refresh AND master count refresh
            fetchLeads(); 
            if (triggerMasterRefresh) triggerMasterRefresh();
            
        } catch (error) {
            console.error("Error deleting lead:", error);
            alert("Error: " + error.message);
        }
    };

    const filteredLeads = leads.filter(lead =>
        (lead.contact_person || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.client_company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'inquiry_no', label: 'Inquiry No' },
        { key: 'contact_person', label: 'Name' }, 
        { key: 'client_company', label: 'Company' }, 
        { key: 'contact_no', label: 'Contact' },
        { key: 'types_of_spaces', label: 'Requirement' }, 
        { key: 'city', label: 'City' },
        { key: 'status', label: 'Status' }
    ];

    if (isLoading && leads.length === 0) return <div className="p-10 text-center">Loading leads...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 sm:p-6 rounded-xl border border-indigo-200">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0 mb-4">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">All Leads</h2>
                        <p className="text-xs sm:text-sm text-gray-600">Manage and track all your business leads</p>
                    </div>
                    {/* The Add Lead Button is now correctly ONLY in the MasterPage, removed from here. */}
                </div>
                <ExcelToolbar schemaKey="leads" data={filteredLeads} onImport={handleImport} entityName="Leads" entityType="Lead" />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input type="text" placeholder="Search leads by name, company, or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">{filteredLeads.length} of {leads.length} leads found</div>
            </div>

            <DataTable 
                data={filteredLeads} 
                columns={columns} 
                rowKey="_id" 
                onView={(row) => setInfoModal({ isOpen: true, data: row })} 
                // CRITICAL: Edit navigates using MongoDB ID
                onEdit={(row) => navigate(`/leads/edit/${row._id}`)} 
                // CRITICAL: Delete uses MongoDB ID
                onDelete={(row) => handleDelete(row._id)} 
            />

            <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="Lead Details" />
        </motion.div>
    );
};

export default AllLeadsPage;