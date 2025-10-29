import React, { useRef, useState } from 'react';
import { Download, Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { downloadExcelTemplate, exportDataToExcel, parseExcelFile } from '../utils/excelUtils';

const ExcelToolbar = ({ schemaKey, data = [], onImport, entityName }) => {
  const fileInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState(null);

  const handleDownloadTemplate = () => {
    downloadExcelTemplate(schemaKey, `${entityName}_template.xlsx`);
    setImportStatus({ type: 'success', message: `Template downloaded successfully!` });
    setTimeout(() => setImportStatus(null), 3000);
  };

  const handleExport = () => {
    if (data && data.length > 0) {
      exportDataToExcel(data, schemaKey, `${entityName}_export_${new Date().toISOString().split('T')[0]}.xlsx`);
      setImportStatus({ type: 'success', message: `Exported ${data.length} records successfully!` });
      setTimeout(() => setImportStatus(null), 3000);
    } else {
      setImportStatus({ type: 'error', message: 'No data to export' });
      setTimeout(() => setImportStatus(null), 3000);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImportStatus({ type: 'info', message: 'Processing file...' });
      const result = await parseExcelFile(file);
      
      if (onImport) {
        onImport(result);
      }
      
      setImportStatus({ 
        type: 'success', 
        message: `Successfully parsed ${result.rowCount} rows from Excel file` 
      });
      setTimeout(() => setImportStatus(null), 5000);
    } catch (error) {
      setImportStatus({ 
        type: 'error', 
        message: `Import failed: ${error.message}` 
      });
      setTimeout(() => setImportStatus(null), 5000);
    }

    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button onClick={handleDownloadTemplate} className="flex items-center bg-indigo-600 text-white font-semibold py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg shadow-md hover:bg-indigo-700 transition-all hover:shadow-lg text-sm sm:text-base" title="Download Excel template">
          <FileSpreadsheet size={16} className="mr-1.5 sm:mr-2 sm:w-[18px] sm:h-[18px]" />
          <span className="hidden sm:inline">Download Template</span>
          <span className="sm:hidden">Template</span>
        </button>

        <button onClick={handleImportClick} className="flex items-center bg-emerald-600 text-white font-semibold py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg shadow-md hover:bg-emerald-700 transition-all hover:shadow-lg text-sm sm:text-base" title="Import data from Excel">
          <Upload size={16} className="mr-1.5 sm:mr-2 sm:w-[18px] sm:h-[18px]" />
          <span className="hidden sm:inline">Import Excel</span>
          <span className="sm:hidden">Import</span>
        </button>

        <button onClick={handleExport} className="flex items-center bg-amber-600 text-white font-semibold py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg shadow-md hover:bg-amber-700 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base" title="Export current data" disabled={!data || data.length === 0}>
          <Download size={16} className="mr-1.5 sm:mr-2 sm:w-[18px] sm:h-[18px]" />
          <span className="hidden sm:inline">Export Data</span>
          <span className="sm:hidden">Export</span>
        </button>

        <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="hidden" />
      </div>

      {importStatus && (
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
          importStatus.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
          importStatus.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
          'bg-blue-50 text-blue-800 border border-blue-200'
        }`}>
          {importStatus.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {importStatus.message}
        </div>
      )}
    </div>
  );
};

export default ExcelToolbar;
