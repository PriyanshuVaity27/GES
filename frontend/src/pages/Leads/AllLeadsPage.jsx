import React, { useState, useEffect } from 'react'; // Import useEffect
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { motion } from 'framer-motion';
import { Search, Plus } from 'lucide-react';
// import { mockLeads } from '../../services/mockData'; // We will replace this
import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import LeadFormModal from '../../components/LeadFormModal';
import MoreInfoModal from '../../components/MoreInfoModal';

const API_BASE_URL = 'http://localhost:5000/api/leads';

const AllLeadsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [leads, setLeads] = useState([]); // Start with an empty array
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
  const navigate = useNavigate(); // Initialize navigate

  // --- Fetch All Leads on Component Mount ---
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(API_BASE_URL, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to fetch leads.');
        const data = await response.json();
        setLeads(data); // Set leads from API
      } catch (error) {
        console.error("Error fetching leads:", error);
        alert("Error: " + error.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeads();
  }, []); // Empty dependency array means this runs once on mount

  const handleImport = (result) => {
    alert(`Successfully imported ${result.rowCount} leads!`);
    // OPTIONAL: Re-fetch leads after import
    // fetchLeads(); 
  };

  // --- Handle NEW lead creation (from modal) ---
  const handleLeadCreated = (newLead) => {
    // Add the new lead to the top of the list
    setLeads([newLead, ...leads]);
    setIsModalOpen(false); // Close the modal
  };

  // --- Handle lead DELETION ---
  const handleDelete = async (leadId) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) {
      return;
    }

    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch(`${API_BASE_URL}/${leadId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete lead.');
      }

      alert(result.message);
      // Remove the lead from state
      setLeads(leads.filter(lead => lead._id !== leadId));
    } catch (error) {
      console.error("Error deleting lead:", error);
      alert("Error: " + error.message);
    }
  };

  const filteredLeads = leads.filter(lead =>
    // Use optional chaining (?) in case some data is missing
    (lead.contact_person || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (lead.client_company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { key: 'inquiry_no', label: 'Inquiry No' },
    { key: 'contact_person', label: 'Name' }, // Changed from 'name'
    { key: 'client_company', label: 'Company' }, // Changed from 'company'
    { key: 'contact_no', label: 'Contact' },
    { key: 'types_of_spaces', label: 'Requirement' }, // Changed from 'requirement'
    { key: 'location_preference', label: 'Location' }, // Changed from 'location'
    { key: 'budget', label: 'Budget' },
    { key: 'status', label: 'Status' }
  ];

  if (isLoading) {
    return <div className="p-10 text-center">Loading leads...</div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
      {/* ... (Header/Toolbar section is unchanged) ... */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 sm:p-6 rounded-xl border border-indigo-200">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0 mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">All Leads</h2>
            <p className="text-xs sm:text-sm text-gray-600">Manage and track all your business leads</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto flex items-center justify-center bg-indigo-600 text-white font-bold py-2.5 px-5 rounded-lg shadow-lg hover:bg-indigo-700 transition-all">
            <Plus size={18} className="mr-2" />Add Lead
          </button>
        </div>
        <ExcelToolbar schemaKey="leads" data={filteredLeads} onImport={handleImport} entityName="Leads" />
      </div>

      {/* ... (Search bar section is unchanged) ... */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
          <input type="text" placeholder="Search leads by name, company, or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">{filteredLeads.length} of {leads.length} leads</div>
      </div>


      <DataTable 
        data={filteredLeads} 
        columns={columns} 
        // Use MongoDB's _id for the key
        rowKey="_id" 
        onView={(row) => setInfoModal({ isOpen: true, data: row })} 
        
        // --- THIS IS THE UPDATED LINE ---
        // Use row._id (from MongoDB) to navigate to the edit page
        onEdit={(row) => navigate(`/leads/edit/${row._id}`)} 
        
        // --- THIS IS THE UPDATED LINE ---
        onDelete={(row) => handleDelete(row._id)} 
      />

      {isModalOpen && (
        <LeadFormModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          // --- THIS IS THE UPDATED PROP ---
          onLeadCreated={handleLeadCreated} 
        />
      )}
      <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="Lead Details" />
    </motion.div>
  );
};

export default AllLeadsPage;