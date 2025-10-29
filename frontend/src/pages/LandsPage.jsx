import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from '../components/ListLayoutTemplate';

// Utility function to get land status badge styling
const getLandStatusBadge = (status) => {
    const color = status === 'Acquired' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${color}`}>{status}</span>;
};

// Reusable component for a single table row
const LandRow = ({ address, zone, size, status, id }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        <td className="p-4"><Link to={`/lands/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600">{address}</Link></td>
        <td className="p-4 text-gray-500 font-sans">{zone}</td>
        <td className="p-4 font-mono text-gray-700">{size}</td>
        <td className="p-4">{getLandStatusBadge(status)}</td>
        <td className="p-4">
            <button className="text-sm bg-yellow-500 text-white px-4 py-1.5 rounded-lg shadow-md hover:bg-yellow-600">View Map</button>
        </td>
    </tr>
);

const LandsPage = () => {
    // Placeholder Data
    const lands = [
        { address: '123 Main St, Anytown', zone: 'R-2 Residential', size: '1.2 Acres', status: 'Acquired', id: 201 },
        { address: '400 Industrial Blvd, Metro City', zone: 'I-1 Commercial', size: '5.0 Acres', status: 'Pending', id: 202 },
        { address: '67 River Road', zone: 'R-1 Residential', size: '0.5 Acres', status: 'Acquired', id: 203 },
    ];

    return (
        <ListLayoutTemplate 
            title="Lands / Properties" 
            dataCount={lands.length} 
            newPath="/lands/new" 
            // Note: ListLayoutTemplate is now correctly imported from ../components/
        >
            
            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <input type="text" placeholder="Search by address or zone..." className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500" />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48">
                    <option value="">Filter by Zoning</option>
                    <option value="R-2">Residential</option>
                    <option value="I-1">Commercial</option>
                </select>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Address</th><th className="py-3 px-4 font-bold">Zoning</th>
                            <th className="py-3 px-4 font-bold">Size</th><th className="py-3 px-4 font-bold">Status</th>
                            <th className="py-3 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {lands.map((land) => (<LandRow key={land.id} {...land} />))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default LandsPage;