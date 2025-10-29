import React, { useState } from 'react';
import { Search, Edit, Trash2, Info } from 'lucide-react'; // Added Edit, Trash2, Info icons

// --- 1. Developer Actions Component ---
const DeveloperActions = ({ contactId, contactName }) => {
    
    // Placeholder functions for click handlers
    const handleUpdate = () => {
        alert(`Navigating to edit form for: ${contactName} (ID: ${contactId})`);
        // In a real app: navigate(`/developers/${contactId}/edit`);
    };

    const handleDelete = () => {
        if (window.confirm(`Are you sure you want to delete ${contactName}?`)) {
            console.log(`Deleting developer ID: ${contactId}`);
            // In a real app: Call delete API endpoint
        }
    };

    const handleMoreInfo = () => {
        alert(`Showing detailed profile for: ${contactName}`);
        // In a real app: navigate(`/developers/${contactId}`);
    };

    return (
        <div className="flex space-x-2 justify-center">
            {/* Update Button (Formal & Aesthetic) */}
            <button
                onClick={handleUpdate}
                className="p-1.5 rounded-md text-indigo-600 hover:bg-indigo-100 transition duration-150"
                aria-label={`Edit profile for ${contactName}`}
                title="Edit"
            >
                <Edit size={18} />
            </button>
            
            {/* More Info Button (Formal & Aesthetic) */}
            <button
                onClick={handleMoreInfo}
                className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition duration-150"
                aria-label={`View detailed information for ${contactName}`}
                title="More Info"
            >
                <Info size={18} />
            </button>

            {/* Delete Button (Formal & Aesthetic - Danger color) */}
            <button
                onClick={handleDelete}
                className="p-1.5 rounded-md text-red-600 hover:bg-red-100 transition duration-150"
                aria-label={`Delete profile for ${contactName}`}
                title="Delete"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
};

// --- 2. Developer Contacts Page Component ---
const DeveloperContactsPage = () => {
    // --- Configuration for this specific sub-page ---
    const SUB_TITLE = "Developer Contacts";
    // ADDED "ACTIONS" to the list of columns
    const COLUMNS = ["DEVELOPER NAME", "TYPE", "CONTACT NAME", "DESIGNATION", "CONTACT NO.", "EMAIL ID", "CITY", "DEPARTMENT", "LOCATION", "ACTIONS"];
    const TOTAL_COUNT = 0; 
    
    const [searchTerm, setSearchTerm] = useState('');
    // Example Data Structure (for rendering the actions, needs 'id' and 'name')
    const developerContacts = [
        // Placeholder data structure for rendering the action buttons
        { id: 1, name: 'Electricians United', type: 'Electrical', contactName: 'J. Smith' },
        { id: 2, name: 'Framing Pros Inc.', type: 'Framing', contactName: 'M. Wilson' },
    ]; 

    return (
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 font-sans">{SUB_TITLE}</h2>
            <p className="text-sm text-gray-500 mb-4">Showing {developerContacts.length} of {TOTAL_COUNT} results</p>

            {/* Search Bar */}
            <div className="flex justify-end mb-4">
                <div className="relative w-full md:w-1/3">
                    <input 
                        type="text" 
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg pr-10 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <Search size={18} className="absolute right-3 top-2.5 text-gray-400" />
                </div>
            </div>

            {/* Main Data Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-fixed text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            {COLUMNS.map((col, index) => (
                                <th 
                                    key={index} 
                                    className="py-3 px-4 font-bold whitespace-nowrap" 
                                    // Make the action column narrower/centered
                                    style={{ width: col === 'ACTIONS' ? '120px' : (index === 0 ? '150px' : '100px'), textAlign: col === 'ACTIONS' ? 'center' : 'left' }}
                                >
                                    {col}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light">
                        
                        {developerContacts.length > 0 ? (
                            // Render data rows if available
                            developerContacts.map((contact) => (
                                <tr key={contact.id} className="hover:bg-gray-50 transition">
                                    {/* Placeholder Cells: You would replace these with actual data fields */}
                                    <td className="p-4 font-semibold text-slate-800">{contact.name}</td>
                                    <td className="p-4 text-gray-500">{contact.type}</td>
                                    <td className="p-4 text-gray-500">{contact.contactName}</td>
                                    {/* ... Fill the rest of the 7 data columns here ... */}
                                    <td className="p-4 text-center">N/A</td> 
                                    <td className="p-4 text-center">N/A</td>
                                    <td className="p-4 text-center">N/A</td>
                                    <td className="p-4 text-center">N/A</td>
                                    <td className="p-4 text-center">N/A</td>
                                    <td className="p-4 text-center">N/A</td>
                                    <td className="p-4 text-center">N/A</td>

                                    {/* Action Cell */}
                                    <td className="p-4">
                                        <DeveloperActions contactId={contact.id} contactName={contact.name} />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            // Empty State
                            <tr>
                                <td colSpan={COLUMNS.length} className="p-8 text-center text-gray-500">
                                    No contacts found for this category.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DeveloperContactsPage;