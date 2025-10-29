// LeadFormModal.js
import React from 'react';
import LeadForm from './LeadForm'; 
// Assuming LeadForm is the component with the form fields

const LeadFormModal = ({ isOpen, onClose, onSubmit }) => {
  if (!isOpen) return null;

  return (
    // Backdrop with semi-transparent black and backdrop-blur for visibility
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm" onClick={onClose}>
      
      {/* Modal Container */}
      <div 
        className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Add New Lead</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-3xl leading-none">
            &times; {/* Simple close 'X' icon */}
          </button>
        </div>

        {/* LeadForm Component */}
        <LeadForm onSubmit={onSubmit} />
        
      </div>
    </div>
  );
};

export default LeadFormModal;