// /src/components/LeadFormModal.js

import React, { useState } from 'react';
import { X, Calendar, Edit3 } from 'lucide-react'; 

// CRITICAL: Replace with your actual backend URL/port
const API_BASE_URL = 'http://localhost:5000/api/leads'; 

const LeadFormModal = ({ isOpen, onClose, onLeadCreated }) => {
    if (!isOpen) return null;

    const initialFormData = {
        inquiry_no: "Auto-generated ",
        inquiry_date: new Date().toISOString().substring(0, 10), // Set default to today
        client_company: "",
        contact_person: "",
        contact_no: "",
        email: "",
        lead_managed_by: "",
        designation: "",
        department: "",
        types_of_spaces: "",
        space_requirement: "",
        transaction_type: "Lease",
        budget: "",
        city: "",
        location_preference: "",
        first_contact_date: "",
        last_contact_date: "",
        action_date: "",
        status: "New",
        next_action_plan: "",
        options_shared: "",
        remark: "",
    };

    const [formData, setFormData] = useState(initialFormData);

    // Universal handler to update form state
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Prepare the Data: Remove placeholder for auto-generated field
        const dataToSend = { ...formData };
        if (dataToSend.inquiry_no === "Auto-generated ") {
            delete dataToSend.inquiry_no;
        }

        // 2. Send the API Request
        try {
            const token = localStorage.getItem('userToken'); // Get JWT token

            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, // For the 'protect' middleware
                },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to create lead.');
            }

            // 3. Success Handling
            console.log('Lead created successfully:', result.lead);
            alert(`Success: ${result.message}`);
            
            // Call parent handler to update the list of leads
            onLeadCreated(result.lead); 
            setFormData(initialFormData); // Reset form

        } catch (error) {
            // 4. Error Handling
            console.error('Error creating lead:', error.message);
            alert(`Error: ${error.message}. Check console for details.`);
        } finally {
            onClose(); // Close the modal
        }
    };

    // Reusable FormInput component structure (FIXED: Uses value prop)
    const FormInput = ({ id, label, type = 'text', required = false, children, placeholder, value, readOnly, ...props }) => (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {type === 'select' ? (
                <select 
                    id={id} 
                    onChange={handleInputChange} 
                    required={required} 
                    value={value} 
                    className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800 appearance-none"
                    {...props}
                >
                    {children}
                </select>
            ) : type === 'textarea' ? (
                <textarea 
                    id={id} 
                    onChange={handleInputChange} 
                    required={required} 
                    rows="3" 
                    value={value} 
                    placeholder={placeholder}
                    className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800"
                    {...props} 
                />
            ) : (
                <input 
                    id={id} 
                    type={type} 
                    onChange={handleInputChange} 
                    required={required} 
                    value={value} 
                    readOnly={readOnly}
                    placeholder={placeholder}
                    className={`mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 ${readOnly ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'}`}
                    {...props} 
                />
            )}
        </div>
    );

    return (
        // Modal Overlay
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            
            {/* Modal Container */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col transform transition-all duration-300 ease-out">
                
                {/* Modal Header */}
                <div className="flex-shrink-0 bg-white p-6 border-b border-gray-200 flex justify-between items-center z-10">
                    <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Add New Lead</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50 focus:ring-2 focus:ring-red-500" aria-label="Close Form">
                        <X size={24} />
                    </button>
                </div>

                {/* Modal Form Content Area - made scrollable */}
                <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6 space-y-6">
                    
                    {/* 1. BASIC INFORMATION (Blue Aesthetic Section) */}
                    <div className="p-5 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-bold text-blue-800 mb-4 font-sans">Basic Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            
                            {/* Inquiry No. (Auto-generated/Read-only) */}
                            <div className="relative">
                                <FormInput 
                                    id="inquiry_no" 
                                    label="Inquiry No." 
                                    value={formData.inquiry_no} 
                                    readOnly 
                                    type="text" 
                                />
                                <Edit3 size={16} className="absolute right-3 top-9 text-gray-400" />
                            </div>
                            
                            {/* Inquiry Date (Mandatory) */}
                            <div className="relative">
                                <FormInput id="inquiry_date" label="Inquiry Date" type="date" value={formData.inquiry_date} required />
                                <Calendar size={18} className="absolute right-3 top-9 text-gray-500 pointer-events-none" />
                            </div>

                            {/* Client Company (Mandatory) */}
                            <FormInput id="client_company" label="Client Company" value={formData.client_company} required placeholder="Client Company *" />
                        </div>
                    </div>

                    {/* 2. CONTACT DETAILS (Green Aesthetic Section) */}
                    <div className="p-5 rounded-xl border border-green-200 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 mb-4 font-sans">Contact Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            
                            <FormInput id="contact_person" label="Contact Person" value={formData.contact_person} required placeholder="Full Name *" />
                            <FormInput id="contact_no" label="Contact No." type="tel" value={formData.contact_no} required placeholder="Contact No. *" />
                            <FormInput id="email" label="Email" type="email" value={formData.email} required placeholder="Email *" />
                            
                            <FormInput id="designation" label="Designation" value={formData.designation} />
                            <FormInput id="department" label="Department" value={formData.department} />
                            
                            <FormInput 
                                id="lead_managed_by" 
                                label="Lead Managed By" 
                                value={formData.lead_managed_by} 
                                required 
                                placeholder="Manager Name/ID *"
                                type="text" 
                            />
                        </div>
                    </div>
                    
                    {/* 3. REQUIREMENTS & STATUS (Indigo Aesthetic Section) */}
                    <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 mb-4 font-sans">Requirements, Status & Follow-up</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Requirements */}
                            <FormInput id="types_of_spaces" label="Types of Spaces" type="select" value={formData.types_of_spaces}>
                                <option value="">Select Type</option>
                                <option value="Office">Office</option>
                                <option value="Retail">Retail</option>
                                <option value="Warehouse">Warehouse</option>
                              <option value="Coworking">Coworking</option>
                                <option value="Industrial">Industrial</option>
                                <option value="Land">Land</option>
                            <option value="Others">Others</option>

                       </FormInput>
                            <FormInput id="space_requirement" label="Space Requirement (sqft)" type="number" value={formData.space_requirement} />
                            <FormInput id="budget" label="Budget (INR)" type="number" value={formData.budget} />
                            
                            {/* Location/Transaction */}
                            <FormInput id="city" label="City" value={formData.city} required />
                            <FormInput id="location_preference" label="Location Preference" value={formData.location_preference} />
                            <FormInput id="transaction_type" label="Transaction Type" type="select" value={formData.transaction_type}>
                                <option value="Lease">Lease</option>
                                <option value="Sale">Sale</option>
                            
                            </FormInput>

                            {/* Status & Follow-up Dates */}
                            <FormInput id="status" label="Status" type="select" value={formData.status}>
                                <option value="New">New</option>
                                <option value="Qualified">Qualified</option>
                                <option value="Contacted">Contacted</option>
                            </FormInput>
                            <FormInput id="next_action_plan" label="Next Action Plan" value={formData.next_action_plan} />
                            <FormInput id="action_date" label="Next Action Date" type="date" value={formData.action_date} />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                            <FormInput id="first_contact_date" label="First Contact Date" type="date" value={formData.first_contact_date} />
                            <FormInput id="last_contact_date" label="Last Contact Date" type="date" value={formData.last_contact_date} />
                        </div>

                        <FormInput id="options_shared" label="Options Shared" type="textarea" value={formData.options_shared} rows="2" placeholder="List properties or documents shared..." />
                        <FormInput id="remark" label="Remark" type="textarea" value={formData.remark} rows="3" placeholder="Any additional notes..." />
                    </div>

                </form>

                {/* Sticky Footer Action Buttons */}
                <div className="flex-shrink-0 bg-white p-6 border-t border-gray-200 flex justify-end space-x-3 shadow-top-md">
                    <button
                        type="button"
                        onClick={onClose}
                        className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 transition-all duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit} // Triggers the form submission via form's onSubmit
                        className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-all duration-200"
                    >
                        Save Lead
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LeadFormModal;