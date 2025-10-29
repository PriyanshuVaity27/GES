import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { mockContacts } from '../../services/mockData';
import ExcelToolbar from '../../components/ExcelToolbar';
import DataTable from '../../components/DataTable';

const ClientContactsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [contacts, setContacts] = useState(mockContacts.client);

  const handleImport = (result) => {
    console.log('Imported client contacts:', result);
    alert(`Successfully imported ${result.rowCount} client contacts! (Preview only - data not persisted)`);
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
    { key: 'city', label: 'City' },
    { key: 'industry', label: 'Industry' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Client Contacts</h2>
          <p className="text-sm text-gray-600">Manage your client contact information</p>
        </div>

        <ExcelToolbar
          schemaKey="contacts_client"
          data={filteredContacts}
          onImport={handleImport}
          entityName="Client_Contacts"
        />
      </div>

      <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-200">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, company, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="text-sm text-gray-600 font-medium whitespace-nowrap">
          {filteredContacts.length} of {contacts.length} contacts
        </div>
      </div>

      <DataTable
        data={filteredContacts}
        columns={columns}
        onView={(row) => alert(`Viewing contact: ${row.first_name} ${row.last_name}`)}
        onEdit={(row) => alert(`Editing contact: ${row.first_name} ${row.last_name}`)}
        onDelete={(row) => {
          if (confirm(`Delete contact: ${row.first_name} ${row.last_name}?`)) {
            setContacts(contacts.filter(c => c.id !== row.id));
          }
        }}
      />
    </motion.div>
  );
};

export default ClientContactsPage;
