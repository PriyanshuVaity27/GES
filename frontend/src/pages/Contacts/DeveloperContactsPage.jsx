import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Edit, Trash2, Info } from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // ⬅️ useNavigate is imported

// Import actual components (assuming paths are correct)
import ExcelToolbar from '../../components/ExcelToolbar.jsx';
import DataTable from '../../components/DataTable.jsx';
import MoreInfoModal from '../../components/MoreInfoModal.jsx';

// API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; 

const DeveloperContactsPage = () => {
    const navigate = useNavigate(); // ⬅️ Initialized useNavigate
    const [searchTerm, setSearchTerm] = useState('');
    const [contacts, setContacts] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    
    // Get refreshKey and fetchCounts from context (if available)
    const outletContext = useOutletContext() || {};
    const { refreshKey, fetchCounts } = outletContext; 

    // --- Fetch Developer Contacts (Wrapped in useCallback) ---
    const fetchDeveloperContacts = useCallback(async () => { 
        if (contacts.length === 0) {
            setIsLoading(true);
        }
        try {
            const token = localStorage.getItem('userToken');
            // Fetch contacts specifically of type 'Developer'
            const response = await fetch(`${API_BASE_URL}?type=Developer`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to fetch developer contacts.');
            }
            const data = await response.json();
            setContacts(data);
        } catch (error) {
            console.error("Error fetching developer contacts:", error);
        } finally {
            setIsLoading(false); 
        }
    }, [contacts.length]); // contacts.length added to prevent infinite loop/stale data warning

    // --- EFFECT ---
    useEffect(() => {
        fetchDeveloperContacts(); 
    }, [fetchDeveloperContacts, refreshKey]); // ⬅️ fetchDeveloperContacts included in dependencies

    const handleImport = (result) => {
        alert(`Successfully imported ${result.rowCount} developer contacts!`);
        fetchDeveloperContacts(); // Re-fetch contacts after import to show new data
        if (fetchCounts) fetchCounts(); // Update master counts
    };

    // --- Handle Deletion ---
    const handleDelete = async (contactId, contactName) => {
        if (!window.confirm(`Are you sure you want to delete contact: ${contactName}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${contactId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok && response.status !== 202) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to delete contact.');
            }

            const result = await response.json();
            alert(result.message); 

            fetchDeveloperContacts();
            if (fetchCounts) fetchCounts(); // Update master counts
        } catch (error) {
            console.error("Error deleting contact:", error);
            alert("Error deleting contact: " + error.message);
        }
    };

    // 🎯 CRITICAL FIX: Implement Edit using nested navigation
    const handleEdit = (rowToEdit) => { 
        // Navigate to: /contacts/developer/edit/:id
        navigate(`/contacts/developer/edit/${rowToEdit._id}`); 
    };


    const filteredContacts = contacts.filter(contact =>
        (contact.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        // Filtering by Developer Company Name (assuming the field exists)
        (contact.developer_company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (contact.email_id || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'developer_company_name', label: 'Company Name' }, // Using developer_company_name from Edit page
        { key: 'developer_type', label: 'Developer Type' }, 
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'contact_no', label: 'Contact' },
        { key: 'email_id', label: 'Email' }, 
        { key: 'location_details.city', label: 'City' } 
    ];

    if (isLoading && contacts.length === 0) return <div className="p-6 text-center">Loading developer contacts...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">

            {/* Header / Toolbar Area */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 sm:p-6 rounded-xl border border-purple-200">
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Developer Contacts</h2>
                    <p className="text-xs sm:text-sm text-gray-600">Manage your developer partner contact information</p>
                </div>
                <ExcelToolbar
                    schemaKey="contacts_developer" 
                    data={filteredContacts} 
                    onImport={handleImport}
                    entityName="Developer_Contacts"
                />
            </div>

            {/* Search Bar and Contact Count */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search developer contacts..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">
                    {filteredContacts.length} of {contacts.length} contacts found
                </div>
            </div>

            {/* Data Table */}
            {isLoading && contacts.length > 0 && <div className="text-center p-4 text-gray-600">Refreshing...</div>}
            <DataTable
                data={filteredContacts}
                columns={columns}
                rowKey="_id" 
                onView={(row) => setInfoModal({ isOpen: true, data: row })}
                onEdit={handleEdit} // ⬅️ Navigation is now correct
                onDelete={(row) => handleDelete(row._id, `${row.first_name} ${row.last_name}`)}
            />

            {/* Details Modal */}
            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Developer Contact Details"
            />
        </motion.div>
    );
};

export default DeveloperContactsPage;