import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from './ListLayoutTemplate';

// Utility to display status (reused from previous suggestions)
const getDevStatusBadge = (status) => {
    const color = status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700';
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${color}`}>{status}</span>;
};

// --- Developer Table Row Component ---
const DeveloperRow = ({ name, specialty, rating, status, id }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        <td className="p-4">
            <Link to={`/developers/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600 transition duration-150">
                {name}
            </Link>
        </td>
        <td className="p-4 text-gray-500 font-sans">{specialty}</td>
        <td className="p-4 font-bold text-yellow-600 font-sans">⭐ {rating}</td>
        <td className="p-4">{getDevStatusBadge(status)}</td>
        <td className="p-4">
            <button 
                className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 transition font-sans"
                aria-label={`View details for ${name}`}
            >
                View Profile
            </button>
        </td>
    </tr>
);

const DevelopersPage = () => {
    // Placeholder Data (Matches Developer entity, which has 4+ sub-parts)
    const developers = [
        { name: 'Electricians United', specialty: 'Electrical', rating: 4.8, status: 'Active', id: 301 },
        { name: 'Framing Pros Inc.', specialty: 'Framing', rating: 4.2, status: 'On Hold', id: 302 },
        { name: 'Pipe & Drain Co.', specialty: 'Plumbing', rating: 5.0, status: 'Active', id: 303 },
        { name: 'Roof Masters LLC', specialty: 'Roofing', rating: 4.5, status: 'Active', id: 304 },
    ];

    return (
        <ListLayoutTemplate 
            title="Developers / Subcontractors" 
            dataCount={developers.length} 
            newPath="/developers/new" 
        >
            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
                <input 
                    type="text" 
                    placeholder="Search by Company Name or Specialty..." 
                    className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans"
                />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans">
                    <option value="">Filter by Specialty</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                </select>
            </div>

            {/* Developers List Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Company Name</th>
                            <th className="py-3 px-4 font-bold">Specialty</th>
                            <th className="py-3 px-4 font-bold">Rating</th>
                            <th className="py-3 px-4 font-bold">Status</th>
                            <th className="py-3 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {developers.map((dev) => (
                            <DeveloperRow key={dev.id} {...dev} id={dev.id} />
                        ))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default DevelopersPage;