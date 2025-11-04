import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2 } from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // IMPORT useNavigate

import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

// API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; 

const ClientContactsPage = () => {
    const navigate = useNavigate(); // Initialize useNavigate hook
    const [searchTerm, setSearchTerm] = useState('');
    const [contacts, setContacts] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const { refreshKey, fetchCounts } = useOutletContext(); 

    // --- Fetch Client Contacts (using useCallback for optimization) ---
    const fetchClientContacts = useCallback(async () => { 
        setIsLoading(true);
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}?type=Client`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to fetch client contacts.');
            }
            const data = await response.json();
            setContacts(data);
        } catch (error) {
            console.error("Error fetching client contacts:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // --- Data Fetch Effect ---
    useEffect(() => {
        fetchClientContacts(); 
    }, [fetchClientContacts, refreshKey]); 

    // --- Handle Import Success ---
    const handleImport = (result) => {
        alert(`Successfully imported ${result.rowCount} client contacts!`);
        fetchClientContacts();
        fetchCounts(); 
    };

    // --- Handle Deletion (remains unchanged) ---
    const handleDelete = async (contactId, contactName) => {
        if (!window.confirm(`Are you sure you want to delete contact: ${contactName}?`)) return;
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${contactId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
            const isPending = response.status === 202;
            const result = await response.json();
            if (!response.ok && !isPending) throw new Error(result.message || 'Failed to delete contact.');

            alert(isPending ? result.message : 'Contact deleted successfully.'); 
            fetchClientContacts();
            fetchCounts();
        } catch (error) {
            console.error("Error deleting contact:", error);
            alert("Error deleting contact: " + error.message);
        }
    };

    // --- Handle Edit (THE FIX) ---
    const handleEdit = (rowToEdit) => { 
        // CORRECT: Use navigate function to push the user to the nested edit route
        navigate(`/contacts/client/edit/${rowToEdit._id}`);
    };


    const filteredContacts = contacts.filter(contact =>
        (contact.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.email_id || '').toLowerCase().includes(searchTerm.toLowerCase()) 
    );

    const columns = [
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'company_name', label: 'Company' },
        { key: 'contact_no', label: 'Contact' },
        { key: 'email_id', label: 'Email' }, 
        { key: 'location_details.city', label: 'City' } 
    ];

    if (isLoading && contacts.length === 0) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin" size={48} /> <span className="ml-3">Loading client contacts...</span></div>; 
    if (!isLoading && contacts.length === 0 && searchTerm === '') return <div className="p-6 text-center text-gray-500">No client contacts found. Click "Add Client" to create one.</div>;


    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">

            {/* Header / Toolbar Area */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-xl border border-blue-200">
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Client Contacts</h2>
                    <p className="text-xs sm:text-sm text-gray-600">Manage your client contact information</p>
                </div>
                <ExcelToolbar
                    schemaKey="contacts_client" 
                    data={filteredContacts} 
                    onImport={handleImport}
                    entityName="Client_Contacts"
                />
            </div>

            {/* Search Bar and Contact Count */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input type="text" placeholder="Search client contacts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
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
                onEdit={handleEdit} // Calls the fixed navigate function
                onDelete={(row) => handleDelete(row._id, `${row.first_name} ${row.last_name}`)}
            />

            {/* Details Modal */}
            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Client Contact Details"
            />
        </motion.div>
    );
};

export default ClientContactsPage;