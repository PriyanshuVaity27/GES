import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from '../components/ListLayoutTemplate';

// Utility to get status badge styling
const getStatusBadge = (status) => {
    switch (status) {
        case 'New': return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">New</span>;
        case 'Qualified': return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">Qualified</span>;
        default: return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">{status}</span>;
    }
};

// Reusable component for a single table row
const LeadRow = ({ name, status, source, value, id }) => (
  <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
    <td className="p-4"><Link to={`/leads/${id}`} className="font-semibold text-slate-800 hover:text-indigo-600">{name}</Link></td>
    <td className="p-4 font-sans">{getStatusBadge(status)}</td>
    <td className="p-4 text-gray-500 font-sans">{source}</td>
    <td className="p-4 font-bold text-green-700 font-sans">{value}</td>
    <td className="p-4">
      <button className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-lg shadow-md hover:bg-indigo-700">Convert</button>
    </td>
  </tr>
);

const LeadsPage = () => {
  // Placeholder data
  const leads = [
    { name: 'Acme Corp Office Renovation', status: 'New', source: 'Website Form', value: '$150,000', id: 1 },
    { name: 'Residential Client #21', status: 'Qualified', source: 'Referral', value: '$45,000', id: 2 },
    { name: 'Smith Family Home Build', status: 'Qualified', source: 'Word of Mouth', value: '$250,000', id: 3 },
  ];

  return (
    <ListLayoutTemplate 
        title="Sales Leads" 
        dataCount={leads.length} 
        newPath="/leads/new"
        // Note: ListLayoutTemplate is now correctly imported from ../components/
    >
      
      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <input type="text" placeholder="Search by name, source, or status..." className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500" />
        <select className="p-3 border border-gray-300 rounded-lg md:w-48">
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="Qualified">Qualified</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
        <table className="min-w-full table-auto text-left divide-y divide-gray-200">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
            <tr>
              <th className="py-3 px-4 font-bold">Name</th><th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold">Source</th><th className="py-3 px-4 font-bold">Value</th>
              <th className="py-3 px-4 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
            {leads.map((lead) => (<LeadRow key={lead.id} {...lead} />))}
          </tbody>
        </table>
      </div>
    </ListLayoutTemplate>
  );
};

export default LeadsPage;