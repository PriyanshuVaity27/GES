// /src/pages/Lands/AllLandsPage.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Info } from 'lucide-react';

const ActionButtons = ({ itemId, itemName, type }) => {
    // NOTE: In a real app, these should call the parent component's handlers (like onDelete/onEdit)
    const handleUpdate = () => { alert(`Editing ${type}: ${itemName}`); };
    const handleDelete = () => { if (window.confirm(`Are you sure you want to delete ${itemName}?`)) { console.log(`Deleting ${type} ID: ${itemId}`); } };
    const handleMoreInfo = () => { alert(`Showing detail for ${type}: ${itemName}`); };

    return (
        <div className="flex space-x-2 justify-center">
            <button onClick={handleUpdate} className="p-1.5 rounded-md text-indigo-600 hover:bg-indigo-100 transition duration-150" title="Update"><Edit size={18} /></button>
            <button onClick={handleMoreInfo} className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition duration-150" title="More Info"><Info size={18} /></button>
            <button onClick={handleDelete} className="p-1.5 rounded-md text-red-600 hover:bg-red-100 transition duration-150" title="Delete"><Trash2 size={18} /></button>
        </div>
    );
};


const getLandStatusBadge = (status) => {
    const color = status === 'Acquired' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${color}`}>{status}</span>;
};

const LandRow = ({ address, zone, size, status, owner, id }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        <td className="p-4"><Link to={`/lands/all/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600">{address}</Link></td>
        <td className="p-4 text-gray-500 font-sans">{zone}</td>
        <td className="p-4 font-mono text-gray-700">{size}</td>
        <td className="p-4">{getLandStatusBadge(status)}</td>
        <td className="p-4 text-center text-gray-500">{owner}</td>
        <td className="p-4 text-center">
            <ActionButtons itemId={id} itemName={address} type="Land" />
        </td>
    </tr>
);

const AllLandsPage = () => {
    const COLUMNS = ["ADDRESS", "ZONING", "SIZE", "STATUS", "OWNER", "CRM ACTIONS"];
    
    // Mock data
    const [searchTerm, setSearchTerm] = useState('');
    const lands = [
        { id: 201, address: '123 Main St, Anytown', zone: 'R-2 Residential', size: '1.2 Acres', status: 'Acquired', owner: 'M. Lee' },
        { id: 202, address: '400 Industrial Blvd', zone: 'I-1 Commercial', size: '5.0 Acres', status: 'Pending', owner: 'B. Gates' },
    ];

    // NOTE: This search bar is redundant if LandsMasterPage is handling the data and filtering.
    // It is kept here as a local component based on your input.

    return (
        <div className="space-y-4"> 
            
            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <input 
                    type="text" 
                    placeholder="Search by address or zone..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500" 
                />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48">
                    <option value="">Filter by Zoning</option>
                </select>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            {COLUMNS.map((col, index) => (<th key={index} className="py-3 px-4 font-bold whitespace-nowrap" style={{ width: col === 'CRM ACTIONS' ? '120px' : '100px', textAlign: col === 'CRM ACTIONS' ? 'center' : 'left' }}>{col}</th>))}
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {lands.map((land) => (<LandRow key={land.id} {...land} />))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AllLandsPage;