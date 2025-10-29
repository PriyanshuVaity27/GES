import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from './ListLayoutTemplate';

// Utility function to get status badge styling
const getStockBadge = (status) => {
    const color = status === 'Low Stock' || status === 'Reorder' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700';
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${color}`}>{status}</span>;
};

// --- Inventory Table Row Component ---
const InventoryRow = ({ name, stock, unit, location, status, id }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        <td className="p-4">
            <Link to={`/inventory/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600 transition duration-150">
                {name}
            </Link>
        </td>
        <td className="p-4 font-mono text-gray-700">{stock} {unit}</td>
        <td className="p-4 text-gray-500">{location}</td>
        <td className="p-4">{getStockBadge(status)}</td>
        <td className="p-4">
            <button 
                className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 transition font-sans"
                aria-label={`Update stock for ${name}`}
            >
                Update
            </button>
        </td>
    </tr>
);

const InventoryPage = () => {
    // Placeholder Data (Example of the Inventory entity's deep attributes)
    const items = [
        { name: 'Steel I-Beams (HSS)', stock: 45, unit: 'units', location: 'Warehouse A', status: 'In Stock', id: 101 },
        { name: 'Drywall Sheets (1/2")', stock: 1200, unit: 'sheets', location: 'Site B Trailer', status: 'Low Stock', id: 102 },
        { name: 'Concrete Mix (Type 1)', stock: 5, unit: 'pallets', location: 'Warehouse A', status: 'Reorder', id: 103 },
        { name: 'Insulation Rolls (R-13)', stock: 88, unit: 'rolls', location: 'Warehouse B', status: 'In Stock', id: 104 },
    ];

    return (
        <ListLayoutTemplate 
            title="Inventory" 
            dataCount={items.length} 
            newPath="/inventory/new" 
        >
            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
                <input 
                    type="text" 
                    placeholder="Search material name or location..." 
                    className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans"
                />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans">
                    <option value="">Filter by Location</option>
                    <option value="Warehouse A">Warehouse A</option>
                    <option value="Site B Trailer">Site B Trailer</option>
                </select>
            </div>

            {/* Inventory List Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Item Name</th>
                            <th className="py-3 px-4 font-bold">Stock</th>
                            <th className="py-3 px-4 font-bold">Location</th>
                            <th className="py-3 px-4 font-bold">Status</th>
                            <th className="py-3 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {items.map((item) => (
                            <InventoryRow key={item.id} {...item} />
                        ))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default InventoryPage;