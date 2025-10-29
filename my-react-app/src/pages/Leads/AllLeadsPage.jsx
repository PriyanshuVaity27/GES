import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus } from 'lucide-react';
import { mockLeads } from '../../services/mockData';
import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import LeadFormModal from '../../components/LeadFormModal';

const AllLeadsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [leads, setLeads] = useState(mockLeads);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleImport = (result) => {
    console.log('Imported data:', result);
    alert(`Successfully imported ${result.rowCount} leads! (Preview only - data not persisted)`);
  };

  const filteredLeads = leads.filter(lead =>
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { key: 'inquiry_no', label: 'Inquiry No' },
    { key: 'name', label: 'Name' },
    { key: 'company', label: 'Company' },
    { key: 'contact_no', label: 'Contact' },
    { key: 'requirement', label: 'Requirement' },
    { key: 'location', label: 'Location' },
    { key: 'budget', label: 'Budget' },
    { key: 'status', label: 'Status' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-200">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">All Leads</h2>
            <p className="text-sm text-gray-600">Manage and track all your business leads</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-5 rounded-lg shadow-lg hover:bg-indigo-700 transition-all duration-200"
          >
            <Plus size={18} className="mr-2" />
            Add Lead
          </button>
        </div>

        <ExcelToolbar
          schemaKey="leads"
          data={filteredLeads}
          onImport={handleImport}
          entityName="Leads"
        />
      </div>

      <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-200">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search leads by name, company, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="text-sm text-gray-600 font-medium whitespace-nowrap">
          {filteredLeads.length} of {leads.length} leads
        </div>
      </div>

      <DataTable
        data={filteredLeads}
        columns={columns}
        onView={(row) => alert(`Viewing lead: ${row.name}`)}
        onEdit={(row) => alert(`Editing lead: ${row.name}`)}
        onDelete={(row) => {
          if (confirm(`Delete lead: ${row.name}?`)) {
            setLeads(leads.filter(l => l.id !== row.id));
          }
        }}
      />

      {isModalOpen && (
        <LeadFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={(data) => {
            console.log('New lead:', data);
            setIsModalOpen(false);
          }}
        />
      )}
    </motion.div>
  );
};

export default AllLeadsPage;
