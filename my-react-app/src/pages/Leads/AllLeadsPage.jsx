import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
// Import the new reusable component
import ActionButtons from '../../components/ActionButtons'; 

const getStatusBadge = (status) => {
    switch (status) {
        case 'New': return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">New</span>;
        case 'Qualified': return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">Qualified</span>;
        default: return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">{status}</span>;
    }
};

const LeadRow = ({ name, status, source, value, assignedTo, id }) => (
  <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
    <td className="p-4"><Link to={`/leads/all/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600">{name}</Link></td>
    <td className="p-4 font-sans">{getStatusBadge(status)}</td>
    <td className="p-4 text-gray-500 font-sans">{source}</td>
    <td className="p-4 font-bold text-green-700 font-sans">{value}</td>
    <td className="p-4 text-center text-gray-500">{assignedTo}</td>
    {/* ACTIONS COLUMN */}
    <td className="p-4 text-center">
      <ActionButtons itemId={id} itemName={name} type="Lead" />
    </td>
  </tr>
);

const AllLeadsPage = () => {
    const SUB_TITLE = "All Active Leads";
    // NOTE: Changed ACTIONS column header from "Actions" to "CRM ACTIONS"
    const COLUMNS = ["NAME", "STATUS", "SOURCE", "VALUE", "ASSIGNED TO", "CRM ACTIONS"];
    const TOTAL_COUNT = 3;
    
    const [searchTerm, setSearchTerm] = useState('');
    const leads = [
        { id: 1, name: 'Acme Corp Renovation', status: 'New', source: 'Website', value: '$150,000', assignedTo: 'User A' },
        { id: 2, name: 'Residential Client #21', status: 'Qualified', source: 'Referral', value: '$45,000', assignedTo: 'User B' },
    ];

    return (
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 font-sans">{SUB_TITLE}</h2>
            <p className="text-sm text-gray-500 mb-4">Showing {leads.length} of {TOTAL_COUNT} results</p>

            <div className="flex justify-end mb-4">
                <div className="relative w-full md:w-1/3">
                    <input type="text" placeholder="Search leads..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg pr-10 focus:ring-indigo-500 focus:border-indigo-500" />
                    <Search size={18} className="absolute right-3 top-2.5 text-gray-400" />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full table-fixed text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            {COLUMNS.map((col, index) => (<th key={index} className="py-3 px-4 font-bold whitespace-nowrap" style={{ width: col === 'CRM ACTIONS' ? '120px' : '100px', textAlign: col === 'CRM ACTIONS' ? 'center' : 'left' }}>{col}</th>))}
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {leads.map((lead) => (<LeadRow key={lead.id} {...lead} />))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AllLeadsPage;