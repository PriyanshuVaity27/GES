import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useOutletContext } from 'react-router-dom'; 

import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

// API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; 

const IndividualOwnerContactsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [contacts, setContacts] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const { refreshKey } = useOutletContext(); 

    // --- Fetch Individual Owner Contacts ---
    const fetchOwnerContacts = async () => {
        if (contacts.length === 0) setIsLoading(true); 
        try {
            const token = localStorage.getItem('userToken');
            // FIX: Use the correct type string from the Mongoose enum
            const response = await fetch(`${API_BASE_URL}?type=Individual Owner`, { 
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to fetch owner contacts.');
            }
            const data = await response.json();
            setContacts(data);
        } catch (error) {
            console.error("Error fetching owner contacts:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- useEffect depends on refreshKey ---
    useEffect(() => {
        fetchOwnerContacts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]);

    const handleImport = (result) => {
        alert(`Successfully imported ${result.rowCount} individual owner contacts!`);
        fetchOwnerContacts(); // Refresh list after import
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
             fetchOwnerContacts(); // Refresh list

        } catch (error) {
            console.error("Error deleting contact:", error);
            alert("Error deleting contact: " + error.message);
        }
    };

    // TODO: Implement Edit functionality
    const handleEdit = (rowToEdit) => { alert(`Editing: ${rowToEdit.first_name} ${rowToEdit.last_name} (Feature coming soon)`); };


    const filteredContacts = contacts.filter(contact =>
        (contact.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        // FIX: Use individual_owner_name
        (contact.individual_owner_name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        // FIX: Use email_id
        (contact.email_id || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'individual_owner_name', label: 'Owner Name' }, // FIX: Used individual_owner_name
        { key: 'owner_type', label: 'Property Type' }, // FIX: Used owner_type
        { key: 'owner_dept_designation', label: 'Designation' }, // FIX: Used owner_dept_designation
        { key: 'first_name', label: 'Contact First Name' },
        { key: 'last_name', label: 'Contact Last Name' },
        { key: 'contact_no', label: 'Contact' },
        { key: 'email_id', label: 'Email' }, // FIX: Used email_id
        { key: 'location_details.city', label: 'City' } // FIX: Used nested field
    ];


    if (isLoading && contacts.length === 0) return <div className="p-6 text-center">Loading individual owner contacts...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">

            {/* Header / Toolbar Area (Green Theme) */}
            <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 sm:p-6 rounded-xl border border-green-200"> 
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Individual Owner Contacts</h2>
                    <p className="text-xs sm:text-sm text-gray-600">Manage contacts for individual property owners.</p>
                </div>
                <ExcelToolbar
                    schemaKey="contacts_owner" 
                    data={filteredContacts}
                    onImport={handleImport}
                    entityName="Individual_Owner_Contacts"
                />
            </div>

            {/* Search Bar and Contact Count */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search owners by name, email, or type..."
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
                onEdit={handleEdit} 
                onDelete={(row) => handleDelete(row._id, `${row.first_name} ${row.last_name}`)} 
            />

            {/* Details Modal */}
            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Individual Owner Contact Details"
            />
        </motion.div>
    );
};

export default IndividualOwnerContactsPage;