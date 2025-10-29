// LeadForm.js
import React, { useState } from 'react';
import FormInput from './FormInput';

const LeadForm = ({ onSubmit }) => {
  // Initialize state with all new fields, including the specific defaults
  const [formData, setFormData] = useState({
    enquiryNo: '', // Auto Generated (Optional)
    contactPerson: '',
    contactNo: '',
    email: '',
    designation: '',
    department: '',
    typeOfSpace: 'Office', // Default from list
    spaceRequirement: '',
    transactionType: 'Lease', // Default from list
    budget: '',
    city: '',
    locationPreference: '',
    description: '',
  });

  // Optimized input handler (assuming FormInput fixes the smooth typing issue)
  const handleInputChange = (e) => {
    // This is where you'd implement debouncing/throttling for performance 
    // if using a heavy side effect (e.g., auto-suggest or external validation).
    // For a standard form, this simple update is usually fast enough.
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    // Logic to handle 'enquiryNo' auto-generation if left blank
    const dataToSubmit = {
      ...formData,
      // Simple logic: if enquiryNo is empty, generate a placeholder ID
      enquiryNo: formData.enquiryNo || `LEAD-${Date.now().toString().slice(-4)}`,
    };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      
      {/* Contact Details Section - Green Background */}
      <div className="p-4 rounded-lg bg-green-50/70 border border-green-200">
        <h3 className="text-lg font-semibold text-green-700 mb-4">Contact Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Contact Details Fields */}
          <FormInput 
            id="contactPerson" 
            label="Contact Person *" 
            type="text" 
            onChange={handleInputChange} 
            required 
          />
          <FormInput 
            id="contactNo" 
            label="Contact No. *" 
            type="tel" 
            onChange={handleInputChange} 
            required 
          />
          <FormInput 
            id="email" 
            label="Email *" 
            type="email" 
            onChange={handleInputChange} 
            required 
          />
          <FormInput 
            id="designation" 
            label="Designation" 
            type="text" 
            onChange={handleInputChange} 
          />
          <FormInput 
            id="department" 
            label="Department" 
            type="text" 
            onChange={handleInputChange} 
          />
          <FormInput 
            id="enquiryNo" 
            label="Enquiry No." 
            type="text" 
            onChange={handleInputChange} 
            placeholder="Auto Generated (Optional)" 
          />
        </div>
      </div>
      
      {/* Property Requirements Section - Purple Background */}
      <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-200">
        <h3 className="text-lg font-semibold text-indigo-700 mb-4">Property Requirements</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Type of Space (Dropdown) */}
          <FormInput 
            id="typeOfSpace" 
            label="Type of Space *" 
            type="select" 
            onChange={handleInputChange} 
            value={formData.typeOfSpace}
            required
          >
            <option value="Office">Office</option>
            <option value="Corporate">Corporate</option>
            <option value="Coworking">Coworking</option>
            <option value="Warehouse">Warehouse</option>
            <option value="Retail">Retail</option>
            <option value="Industrial">Industrial</option>
            <option value="Land">Land</option>
          </FormInput>

          {/* Space Requirement (Text) */}
          <FormInput 
            id="spaceRequirement" 
            label="Space Requirement *" 
            type="text" 
            onChange={handleInputChange} 
            required 
            placeholder="e.g., 5000 sq.ft."
          />

          {/* Transaction Type (Dropdown) */}
          <FormInput 
            id="transactionType" 
            label="Transaction Type *" 
            type="select" 
            onChange={handleInputChange} 
            value={formData.transactionType}
            required
          >
            <option value="Lease">Lease</option>
            <option value="Sale">Sale</option>
          </FormInput>
        </div>
        
        {/* Budget and Location Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <FormInput 
            id="budget" 
            label="Budget" 
            type="text" 
            onChange={handleInputChange} 
            placeholder="Enter budget amount"
          />
          <FormInput 
            id="city" 
            label="City" 
            type="text" 
            onChange={handleInputChange} 
          />
          <FormInput 
            id="locationPreference" 
            label="Location Preference" 
            type="text" 
            onChange={handleInputChange} 
          />
        </div>
        
        {/* Description (Textarea) */}
        <div className="mt-4">
          <FormInput 
            id="description" 
            label="Description" 
            type="textarea" 
            onChange={handleInputChange} 
            placeholder="Enter detailed description..."
          />
        </div>
      </div>
      
      {/* Submit Button - Styled to match the 'Add Lead' button in the image */}
      <div className="flex justify-end pt-4">
        <button 
          type="submit" 
          className="px-6 py-2 bg-green-600 text-white font-semibold rounded-md shadow-md hover:bg-green-700 transition duration-150"
        >
          <span className="text-xl leading-none">+</span> Add Lead
        </button>
      </div>
    </form>
  );
};

export default LeadForm;