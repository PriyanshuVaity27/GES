import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useOutletContext } from 'react-router-dom'; // Import useOutletContext

// Remove mock data import
// import { mockContacts } from '../../services/mockData';
// --- FIX: Added .jsx extensions ---
import ExcelToolbar from '../../components/ExcelToolbar.jsx';
import DataTable from '../../components/DataTable.jsx';
import MoreInfoModal from '../../components/MoreInfoModal.jsx';

// API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; // Adjust if needed

const DeveloperContactsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [contacts, setContacts] = useState([]); // Start with empty array
    const [isLoading, setIsLoading] = useState(true); // Loading state
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const { refreshKey } = useOutletContext(); // Get refreshKey from parent context

    // --- Fetch Developer Contacts ---
    const fetchDeveloperContacts = async () => { // Made it a reusable function
        // Keep loading indicator active only if fetching for the first time or refreshing
        if (contacts.length === 0) {
            setIsLoading(true);
        }
        console.log("Fetching Developer Contacts..."); // Debug log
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
            console.log("Fetched Developer Contacts:", data.length); // Debug log
            setContacts(data);
        } catch (error) {
            console.error("Error fetching developer contacts:", error);
            // alert("Error: " + error.message); // Avoid alert for fetch errors
        } finally {
            setIsLoading(false); // Set loading false after fetch attempt
        }
    };

    // --- useEffect now depends on refreshKey ---
     useEffect(() => {
        fetchDeveloperContacts(); // Fetch on component mount AND when refreshKey changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]); // Add refreshKey to dependency array

    const handleImport = (result) => {
        alert(`Successfully imported ${result.rowCount} developer contacts!`);
        // Re-fetch contacts after import to show new data
        fetchDeveloperContacts();
    };

     // --- Handle Deletion ---
     const handleDelete = async (contactId, contactName) => {
        // Use custom modal/dialog instead of confirm
        if (!window.confirm(`Are you sure you want to delete contact: ${contactName}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${contactId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Handle both 200 (Admin delete) and 202 (Employee request) as success locally
            if (!response.ok && response.status !== 202) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to delete contact.');
            }

             const result = await response.json();
             alert(result.message); // Show backend message (deleted or request submitted)

            // Re-fetch data after successful deletion/request to update list and counts
            fetchDeveloperContacts();
             // Optionally filter locally only if status is 200
            // if(response.status === 200){
            //     setContacts(contacts.filter(c => c._id !== contactId));
            // }

        } catch (error) {
            console.error("Error deleting contact:", error);
            alert("Error deleting contact: " + error.message);
        }
    };


    const filteredContacts = contacts.filter(contact =>
        (contact.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'company_name', label: 'Company' },
        { key: 'contact_no', label: 'Contact' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'City' }
        // Add more columns as needed based on your Contact model
    ];

    // Show loading indicator only on initial load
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
                    schemaKey="contacts_developer" // Ensure this key matches your config if used
                    data={filteredContacts} // Export filtered data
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
                        placeholder="Search developer contacts..." // Updated placeholder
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
            {/* Show refresh indicator only when loading but contacts already exist */}
            {isLoading && contacts.length > 0 && <div className="text-center p-4 text-gray-600">Refreshing...</div>}
            <DataTable
                data={filteredContacts}
                columns={columns}
                rowKey="_id" // Use MongoDB _id
                onView={(row) => setInfoModal({ isOpen: true, data: row })}
                // TODO: Implement Edit navigation/modal for contacts
                onEdit={(row) => alert(`Editing: ${row.first_name} ${row.last_name} (Feature coming soon)`)}
                // Call handleDelete with _id and name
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

