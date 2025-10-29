import React from 'react';

const FormLayoutTemplate = ({ title, onSave, onCancel, children }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* 1. Sticky Header with Actions */}
      <header className="sticky top-16 bg-gray-100 py-4 z-10 border-b border-gray-300 -mx-6 px-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-extrabold text-slate-800 font-sans">{title}</h1>
          <div className="flex space-x-3">
            <button 
              onClick={onCancel} 
              className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-100 transition duration-150"
            >
              Cancel
            </button>
            <button 
              onClick={onSave} 
              className="bg-green-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-green-700 transition duration-150"
              type="submit" // Important for forms
            >
              Save Entry
            </button>
          </div>
        </div>
      </header>

      {/* 2. Form Content Area */}
      <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200">
        {children}
      </div>

    </div>
  );
};

export default FormLayoutTemplate;