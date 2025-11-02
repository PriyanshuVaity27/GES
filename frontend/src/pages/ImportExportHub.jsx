import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

// Import schemas from the new schema file
import { entitySchemas } from '../utils/entitySchemas';
// Import functions from the excel utils file
import { downloadExcelTemplate, parseExcelFile } from '../utils/excelUtils';


// --- EntityCard Component ---
const EntityCard = ({ name, schemaKey }) => {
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
      setStatus({ type: 'loading', message: 'Processing file...' });
      
      // Pass the schemaKey to parseExcelFile
      const result = await parseExcelFile(file, schemaKey);
      
      // TODO: Send 'result.data' to your backend API
      // e.g., await api.post(`/import/${schemaKey}`, result.data)
      
      setStatus({ type: 'success', message: `Parsed ${result.rowCount} rows! (Ready for API)` });
      setTimeout(() => setStatus(null), 3000);
      
    } catch (error) {
      console.error("Import Error:", error);
      setStatus({ type: 'error', message: error.message || 'Import failed' });
      setTimeout(() => setStatus(null), 5000);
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
          <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" disabled={status?.type === 'loading'} />
          <div className={`flex items-center justify-center text-white py-2.5 px-4 rounded-lg transition font-medium text-sm ${
            status?.type === 'loading' 
            ? 'bg-emerald-400 cursor-not-allowed' 
            : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'
          }`}>
            {status?.type === 'loading' ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Upload size={16} className="mr-2" />}
            {status?.type === 'loading' ? 'Importing...' : 'Import'}
          </div>
        </label>
      </div>

      {status && (
        <div className={`text-xs py-2 px-3 rounded-lg flex items-center gap-2 ${
          status.type === 'success' ? 'bg-green-50 text-green-700' :
          status.type === 'error' ? 'bg-red-50 text-red-700' :
          'bg-blue-50 text-blue-700'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={14} /> : status.type === 'error' ? <AlertCircle size={14} /> : <Loader2 size={14} className="animate-spin" />}
          {status.message}
        </div>
      )}
    </motion.div>
  );
};


// --- ImportExportHub Component ---
const ImportExportHub = () => {
  
  // Generate the 'entities' array directly from the imported entitySchemas
  const entities = Object.keys(entitySchemas).map(schemaKey => ({
    name: entitySchemas[schemaKey].displayName,
    schemaKey: schemaKey,
  }));
  
  // Sort alphabetically by name
  entities.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="p-6 space-y-6">
      <div className=" from-indigo-600 to-purple-600 p-8 rounded-2xl text-black shadow-xl">
        <h1 className="text-4xl font-bold mb-3">Import & Export Hub</h1>
        <p className="text-black-100 text-lg">
          Download Excel templates, import bulk data, and export existing records for all entities.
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
              <p className="text-sm text-gray-600">Get a pre-formatted Excel file with correct columns.</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <div className="bg-emerald-100 p-2 rounded-full mr-3">
                  <FileSpreadsheet className="text-emerald-600" size={20} />
                </div>
                <h3 className="font-bold text-gray-800">2. Fill Your Data</h3>
              </div>
              <p className="text-sm text-gray-600">Add your records following the template format.</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <div className="bg-purple-100 p-2 rounded-full mr-3">
                  <Upload className="text-purple-600" size={20} />
                </div>
                <h3 className="font-bold text-gray-800">3. Import</h3>
              </div>
              <p className="text-sm text-gray-600">Upload the file. Data is parsed and ready for API upload.</p>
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