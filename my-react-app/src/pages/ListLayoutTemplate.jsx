import React from 'react';
import { Link } from 'react-router-dom';

const ListLayoutTemplate = ({ title, dataCount, newPath, children }) => {
  return (
    <div className="space-y-6">
      
      {/* 1. Page Header: Title/Count and Action Buttons */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b border-gray-300">
        <h1 className="text-3xl font-extrabold text-slate-800 font-sans mb-3 md:mb-0">
          {title} <span className="text-indigo-600">({dataCount})</span>
        </h1>
        
        {/* ACTION BUTTONS GROUP */}
        <div className="flex space-x-3">
          {/* New Entry Button (Primary) */}
          <Link to={newPath} className="bg-green-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-green-700 transition duration-150 font-sans text-sm md:text-base focus:ring-2 focus:ring-green-500">
            + New Entry
          </Link>
          
          {/* Import Button (Secondary) */}
          <button onClick={() => alert(`Opening Import dialog for ${title}`)} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-100 transition duration-150 font-sans text-sm md:text-base focus:ring-2 focus:ring-indigo-500">
            Import (Excel)
          </button>
          
          {/* Export Button (Secondary) */}
          <button onClick={() => alert(`Exporting all ${title}`)} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-100 transition duration-150 font-sans text-sm md:text-base focus:ring-2 focus:ring-indigo-500">
            Export (Excel)
          </button>
        </div>
      </header>
      
      {/* 2. Main Content (Filters and Table/Cards) */}
      {children}
    </div>
  );
};

export default ListLayoutTemplate;