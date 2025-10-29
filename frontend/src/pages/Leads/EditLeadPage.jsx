// src/pages/Leads/EditLeadPage.js

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Calendar, Edit3, ArrowLeft } from 'lucide-react';

// CRITICAL: Use the same base URL
const API_BASE_URL = 'http://localhost:5000/api/leads';

// Helper function to format dates from API (ISO string) to "YYYY-MM-DD" for input
const formatApiDate = (dateString) => {
  if (!dateString) return "";
  try {
    return new Date(dateString).toISOString().substring(0, 10);
  } catch (e) {
    console.error("Invalid date string:", dateString);
    return "";
  }
};

// Reusable FormInput component (copied from your LeadFormModal)
const FormInput = ({ id, label, type = 'text', required = false, children, placeholder, value, readOnly, ...props }) => (
  <div className="space-y-1">
    <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {type === 'select' ? (
      <select id={id} required={required} value={value} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800 appearance-none" {...props}>
        {children}
      </select>
    ) : type === 'textarea' ? (
      <textarea id={id} required={required} rows="3" value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800" {...props} />
    ) : (
      <input id={id} type={type} required={required} value={value} readOnly={readOnly} placeholder={placeholder} className={`mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 ${readOnly ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'}`} {...props} />
    )}
  </div>
);


// --- Main Edit Page Component ---

const EditLeadPage = () => {
  const { id } = useParams(); // Get the lead ID from the URL
  const navigate = useNavigate(); // To go back after saving/canceling
  const [formData, setFormData] = useState(null); // Start as null to show loading
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeadData = async () => {
      try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch lead data.');
        }

        const data = await response.json();
        
        // Format dates from API before setting state
        const formattedData = {
          ...data,
          inquiry_date: formatApiDate(data.inquiry_date),
          first_contact_date: formatApiDate(data.first_contact_date),
          last_contact_date: formatApiDate(data.last_contact_date),
          action_date: formatApiDate(data.action_date),
        };
        
        setFormData(formattedData);
      } catch (err) {
        setError(err.message);
        alert(`Error: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeadData();
  }, [id]);

  // Universal handler to update form state
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // Handle UPDATE (PUT) request
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData) return;

    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT', // Use PUT (or PATCH) for updates
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update lead.');
      }
      
      alert(`Success: ${result.message}`);
      navigate('/leads/all'); // Go back to the leads list

    } catch (error) {
      console.error('Error updating lead:', error.message);
      alert(`Error: ${error.message}.`);
    }
  };

  // Show loading/error states
  if (isLoading) {
    return <div className="p-10 text-center">Loading lead data...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-500">Error: {error}</div>;
  }

  // Once data is loaded, show the form
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-4 sm:p-6"
    >
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
        
        {/* Page Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <div>
             <button 
               onClick={() => navigate(-1)} // Go back one step
               className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors"
             >
               <ArrowLeft size={16} className="mr-1" /> Back to Leads
             </button>
            <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Lead</h2>
            <p className="text-sm text-gray-500">Inquiry No: {formData.inquiry_no}</p>
          </div>
        </div>

        {/* Form Content Area */}
        {/* We must check formData is not null before rendering the form */}
        {formData && (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* 1. BASIC INFORMATION */}
            <div className="p-5 rounded-xl border border-blue-200 bg-blue-50">
              <h3 className="text-lg font-bold text-blue-800 mb-4 font-sans">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="relative">
                  <FormInput id="inquiry_no" label="Inquiry No." value={formData.inquiry_no} readOnly type="text" />
                  <Edit3 size={16} className="absolute right-3 top-9 text-gray-400" />
                </div>
                <div className="relative">
                  <FormInput id="inquiry_date" label="Inquiry Date" type="date" value={formData.inquiry_date} onChange={handleInputChange} required />
                  <Calendar size={18} className="absolute right-3 top-9 text-gray-500 pointer-events-none" />
                </div>
                <FormInput id="client_company" label="Client Company" value={formData.client_company} onChange={handleInputChange} required placeholder="Client Company *" />
              </div>
            </div>

            {/* 2. CONTACT DETAILS */}
            <div className="p-5 rounded-xl border border-green-200 bg-green-50">
              <h3 className="text-lg font-bold text-green-800 mb-4 font-sans">Contact Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormInput id="contact_person" label="Contact Person" value={formData.contact_person} onChange={handleInputChange} required placeholder="Full Name *" />
                <FormInput id="contact_no" label="Contact No." type="tel" value={formData.contact_no} onChange={handleInputChange} required placeholder="Contact No. *" />
                <FormInput id="email" label="Email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="Email *" />
                <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} />
                <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} />
                <FormInput id="lead_managed_by" label="Lead Managed By" value={formData.lead_managed_by} onChange={handleInputChange} required placeholder="Manager Name/ID *" type="text" />
              </div>
            </div>
            
            {/* 3. REQUIREMENTS & STATUS */}
            <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50">
              <h3 className="text-lg font-bold text-indigo-800 mb-4 font-sans">Requirements, Status & Follow-up</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormInput id="types_of_spaces" label="Types of Spaces" type="select" value={formData.types_of_spaces} onChange={handleInputChange}>
                    <option value="">Select Type</option>
                    <option value="Office">Office</option>
                    <option value="Retail">Retail</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Coworking">Coworking</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Land">Land</option>
                    <option value="Others">Others</option>
                </FormInput>
                <FormInput id="space_requirement" label="Space Requirement (sqft)" type="number" value={formData.space_requirement} onChange={handleInputChange} />
                <FormInput id="budget" label="Budget (INR)" type="number" value={formData.budget} onChange={handleInputChange} />
                <FormInput id="city" label="City" value={formData.city} onChange={handleInputChange} required />
                <FormInput id="location_preference" label="Location Preference" value={formData.location_preference} onChange={handleInputChange} />
                <FormInput id="transaction_type" label="Transaction Type" type="select" value={formData.transaction_type} onChange={handleInputChange}>
                    <option value="Lease">Lease</option>
                    <option value="Sale">Sale</option>
                </FormInput>
                <FormInput id="status" label="Status" type="select" value={formData.status} onChange={handleInputChange}>
                    <option value="New">New</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Contacted">Contacted</option>
                    {/* Add other statuses as needed */}
                </FormInput>
                <FormInput id="next_action_plan" label="Next Action Plan" value={formData.next_action_plan} onChange={handleInputChange} />
                <FormInput id="action_date" label="Next Action Date" type="date" value={formData.action_date} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <FormInput id="first_contact_date" label="First Contact Date" type="date" value={formData.first_contact_date} onChange={handleInputChange} />
                <FormInput id="last_contact_date" label="Last Contact Date" type="date" value={formData.last_contact_date} onChange={handleInputChange} />
              </div>
              <FormInput id="options_shared" label="Options Shared" type="textarea" value={formData.options_shared} onChange={handleInputChange} rows="2" placeholder="List properties or documents shared..." />
              <FormInput id="remark" label="Remark" type="textarea" value={GformData.remark} onChange={handleInputChange} rows="3" placeholder="Any additional notes..." />
            </div>

          </form>
        )}

        {/* Action Buttons Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/leads/all')} // Navigate back to the list
            className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 transition-all duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit} // Triggers the form's onSubmit
            className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-all duration-200"
          >
            Save Changes
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EditLeadPage;