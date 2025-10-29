import React from 'react';
import { Edit, Trash2, Info } from 'lucide-react';

const ActionButtons = ({ itemId, itemName, type }) => {
    // Placeholder functions
    const handleUpdate = () => { alert(`Editing ${type}: ${itemName}`); };
    const handleDelete = () => { if (window.confirm(`Are you sure you want to delete ${itemName}?`)) { console.log(`Deleting ${type} ID: ${itemId}`); } };
    const handleMoreInfo = () => { /* In a real app: navigate(`/${type}s/${itemId}`); */ alert(`Showing detail for ${type}: ${itemName}`); };

    return (
        <div className="flex space-x-2 justify-center">
            {/* Update/Edit */}
            <button onClick={handleUpdate} className="p-1.5 rounded-md text-indigo-600 hover:bg-indigo-100 transition duration-150" title="Update"><Edit size={18} /></button>
            {/* More Info */}
            <button onClick={handleMoreInfo} className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition duration-150" title="More Info"><Info size={18} /></button>
            {/* Delete */}
            <button onClick={handleDelete} className="p-1.5 rounded-md text-red-600 hover:bg-red-100 transition duration-150" title="Delete"><Trash2 size={18} /></button>
        </div>
    );
};

export default ActionButtons;