import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { entitySchemas, downloadExcelTemplate, parseExcelFile } from '../utils/excelUtils';

const EntityCard = ({ name, schemaKey, icon }) => {
  const [status, setStatus] = useState(null);

  const handleDownloadTemplate = () => {
    downloadExcelTemplate(schemaKey, `${name}_Template.xlsx`);
    setStatus({ type: 'success', message: 'Template downloaded!' });
    setTimeout(() => setStatus(null), 2000);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setStatus({ type: 'loading', message: 'Processing...' });
      const result = await parseExcelFile(file);
      setStatus({ type: 'success', message: `Imported ${result.rowCount} rows!` });
      setTimeout(() => setStatus(null), 3000);
    } catch (error) {
      setStatus({ type: 'error', message: 'Import failed' });
      setTimeout(() => setStatus(null), 3000);
    }
    e.target.value = '';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white p-6 rounded-xl border-2 border-gray-200 hover:border-indigo-400 transition-all shadow-sm hover:shadow-lg"
    >
      <div className="flex items-center mb-4">
        <div className="p-3 bg-indigo-100 rounded-lg mr-4">
          <FileSpreadsheet className="text-indigo-600" size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-800">{name}</h3>
      </div>

      <div className="flex gap-2 mb-3">
        <button
          onClick={handleDownloadTemplate}
          className="flex-1 flex items-center justify-center bg-indigo-600 text-white py-2.5 px-4 rounded-lg hover:bg-indigo-700 transition font-medium text-sm"
        >
          <Download size={16} className="mr-2" />
          Template
        </button>

        <label className="flex-1">
          <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
          <div className="flex items-center justify-center bg-emerald-600 text-white py-2.5 px-4 rounded-lg hover:bg-emerald-700 transition cursor-pointer font-medium text-sm">
            <Upload size={16} className="mr-2" />
            Import
          </div>
        </label>
      </div>

      {status && (
        <div className={`text-xs py-2 px-3 rounded-lg flex items-center gap-2 ${
          status.type === 'success' ? 'bg-green-50 text-green-700' :
          status.type === 'error' ? 'bg-red-50 text-red-700' :
          'bg-blue-50 text-blue-700'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
          {status.message}
        </div>
      )}
    </motion.div>
  );
};

const ImportExportHub = () => {
  const entities = [
    { name: 'Leads', schemaKey: 'leads' },
    { name: 'Client Contacts', schemaKey: 'contacts_client' },
    { name: 'Developer Contacts', schemaKey: 'contacts_developer' },
    { name: 'Individual Owner Contacts', schemaKey: 'contacts_individualOwner' },
    { name: 'Broker Contacts', schemaKey: 'contacts_broker' },
    { name: 'Other Contacts', schemaKey: 'contacts_other' },
    { name: 'Corporate Developers', schemaKey: 'developers_corporate' },
    { name: 'Coworking Developers', schemaKey: 'developers_coworking' },
    { name: 'Warehouse Developers', schemaKey: 'developers_warehouse' },
    { name: 'Mall Developers', schemaKey: 'developers_mall' },
    { name: 'Corporate Projects', schemaKey: 'projects_corporate' },
    { name: 'Coworking Projects', schemaKey: 'projects_coworking' },
    { name: 'Warehouse Projects', schemaKey: 'projects_warehouse' },
    { name: 'Retail/Mall Projects', schemaKey: 'projects_retail' },
    { name: 'Corporate Inventory', schemaKey: 'inventory_corporate' },
    { name: 'Managed Offices Inventory', schemaKey: 'inventory_managedOffices' },
    { name: 'Warehouse Inventory', schemaKey: 'inventory_warehouses' },
    { name: 'Retail/Mall Inventory', schemaKey: 'inventory_retail' },
    { name: 'Lands', schemaKey: 'lands' }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-2xl text-white shadow-xl">
        <h1 className="text-4xl font-bold mb-3">Import & Export Hub</h1>
        <p className="text-indigo-100 text-lg">
          Download Excel templates, import bulk data, and export existing records for all entities
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-blue-900 mb-3">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-center mb-2">
              <div className="bg-indigo-100 p-2 rounded-full mr-3">
                <Download className="text-indigo-600" size={20} />
              </div>
              <h3 className="font-bold text-gray-800">1. Download Template</h3>
            </div>
            <p className="text-sm text-gray-600">Get a pre-formatted Excel file with example data</p>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-center mb-2">
              <div className="bg-emerald-100 p-2 rounded-full mr-3">
                <FileSpreadsheet className="text-emerald-600" size={20} />
              </div>
              <h3 className="font-bold text-gray-800">2. Fill Your Data</h3>
            </div>
            <p className="text-sm text-gray-600">Add your records following the template format</p>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-center mb-2">
              <div className="bg-purple-100 p-2 rounded-full mr-3">
                <Upload className="text-purple-600" size={20} />
              </div>
              <h3 className="font-bold text-gray-800">3. Import</h3>
            </div>
            <p className="text-sm text-gray-600">Upload the file to bulk import your data</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">All Entities</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entities.map((entity, index) => (
            <EntityCard key={index} {...entity} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImportExportHub;
