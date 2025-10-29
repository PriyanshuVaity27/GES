import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { mockContacts } from '../../services/mockData';
import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

const ClientContactsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [contacts, setContacts] = useState(mockContacts.client);
  const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

  const handleImport = (result) => {
    alert(`Successfully imported ${result.rowCount} client contacts!`);
  };

  const filteredContacts = contacts.filter(contact =>
    contact.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { key: 'first_name', label: 'First Name' },
    { key: 'last_name', label: 'Last Name' },
    { key: 'designation', label: 'Designation' },
    { key: 'company_name', label: 'Company' },
    { key: 'contact_no', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'city', label: 'City' }
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-xl border border-blue-200">
        <div className="mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Client Contacts</h2>
          <p className="text-xs sm:text-sm text-gray-600">Manage your client contact information</p>
        </div>
        <ExcelToolbar schemaKey="contacts_client" data={filteredContacts} onImport={handleImport} entityName="Client_Contacts" />
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
          <input type="text" placeholder="Search contacts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">{filteredContacts.length} of {contacts.length} contacts</div>
      </div>

      <DataTable data={filteredContacts} columns={columns} onView={(row) => setInfoModal({ isOpen: true, data: row })} onEdit={(row) => alert(`Editing: ${row.first_name} ${row.last_name}`)} onDelete={(row) => confirm(`Delete ${row.first_name}?`) && setContacts(contacts.filter(c => c.id !== row.id))} />

      <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="Client Contact Details" />
    </motion.div>
  );
};

export default ClientContactsPage;
