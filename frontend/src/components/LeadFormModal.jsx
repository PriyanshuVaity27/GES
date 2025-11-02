// /src/components/LeadFormModal.js

import React, { useState, useEffect } from 'react';
import { X, Calendar, Edit3, Loader, User as UserIcon } from 'lucide-react'; 

// CRITICAL: Use the same base URL
const API_BASE_URL = 'http://localhost:5000/api/leads'; 
const USERS_API_URL = 'http://localhost:5000/api/users'; // Endpoint to fetch users

const LeadFormModal = ({ isOpen, onClose, onLeadCreated }) => {
    if (!isOpen) return null;

    const initialFormData = {
        inquiry_no: "Auto-generated ",
        inquiry_date: new Date().toISOString().substring(0, 10), 
        client_company: "",
        contact_person: "",
        contact_no: "",
        email: "",
        // Initialize with null or empty string, waiting for user selection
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
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [availableUsers, setAvailableUsers] = useState([]); // State to hold users for dropdown

    // --- EFFECT: Fetch Users for Dropdown ---
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('userToken');
                const response = await fetch(USERS_API_URL, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                
                if (!response.ok) {
                    throw new Error("Failed to load user list for assignment.");
                }
                
                const users = await response.json();
                setAvailableUsers(users);
                
                // OPTIONAL: If the list is small, default managed_by to the current user's ID
                // For now, we leave it blank, but we ensure the first selection is the current user's ID if available.
                // You would need to store the current user's ID in localStorage or context to do this properly.

            } catch (err) {
                console.error("User fetch error:", err.message);
                // Set an error message if users can't be fetched, as assignment is required
                setError("Cannot assign lead: " + err.message);
            }
        };
        fetchUsers();
    }, []); 

    // Universal handler to update form state
    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [id]: type === 'number' && value !== '' ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // --- VALIDATION FIX: Ensure lead_managed_by is an actual ID ---
        if (!formData.lead_managed_by || formData.lead_managed_by === "") {
            setError("Lead Managed By must be selected.");
            setIsSubmitting(false);
            return;
        }

        // 1. Prepare the Data
        const dataToSend = Object.keys(formData).reduce((acc, key) => {
            const value = formData[key];
            if (value !== "Auto-generated " && value !== "") {
                acc[key] = value;
            }
            return acc;
        }, {});
        
        // 2. Send the API Request
        try {
            const token = localStorage.getItem('userToken');

            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to create lead.');
            }

            // 3. Success Handling
            alert(`Success! Lead ${result.lead.inquiry_no} created: ${result.message}`);
            
            if (onLeadCreated) onLeadCreated(result.lead);
            
            setFormData(initialFormData); 
            onClose(); 

        } catch (err) {
            console.error('Error creating lead:', err.message);
            setError(err.message); 
        } finally {
            setIsSubmitting(false);
        }
    };

    // Reusable FormInput component structure (Optimized for focus and state binding)
    const FormInput = ({ id, label, type = 'text', required = false, children, placeholder, value, readOnly, rows, options, ...props }) => {
        const InputElement = type === 'select' ? 'select' : type === 'textarea' ? 'textarea' : 'input';
        
        return (
            <div className="space-y-1">
                <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <InputElement 
                    id={id} 
                    name={id} 
                    type={type} 
                    onChange={handleInputChange} 
                    required={required} 
                    value={value} 
                    readOnly={readOnly}
                    placeholder={placeholder}
                    rows={rows} 
                    disabled={isSubmitting || readOnly || (id === 'lead_managed_by' && availableUsers.length === 0)} // Disable if no users fetched
                    className={`mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 ${readOnly ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'} disabled:bg-gray-100 disabled:opacity-70`}
                    {...props} 
                >
                    {children}
                    {/* Render options dynamically for user assignment */}
                    {id === 'lead_managed_by' && (
                        <>
                            <option value="" disabled>Select User</option>
                            {availableUsers.map(user => (
                                <option key={user._id} value={user._id}>
                                    {user.username} ({user.role})
                                </option>
                            ))}
                        </>
                    )}
                </InputElement>
            </div>
        );
    };

    return (
        // Modal Overlay
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            
            {/* Modal Container */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col transform transition-all duration-300 ease-out">
                
                {/* Modal Header */}
                <div className="flex-shrink-0 bg-white p-6 border-b border-gray-200 flex justify-between items-center z-10">
                    <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Add New Lead</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-gray-500 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50 focus:ring-2 focus:ring-red-500 disabled:opacity-50" aria-label="Close Form">
                        <X size={24} />
                    </button>
                </div>

                {/* Modal Form Content Area - made scrollable */}
                <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto space-y-6">
                    
                    <div className="p-6 space-y-6">
                        {/* Error Display */}
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                <span className="block sm:inline">Error: {error}</span>
                            </div>
                        )}
                        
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
                                
                                {/* CRITICAL FIX: Lead Managed By (Now a SELECT dropdown) */}
                                <div className="relative">
                                    <FormInput 
                                        id="lead_managed_by" 
                                        label="Lead Managed By" 
                                        value={formData.lead_managed_by} 
                                        required 
                                        type="select"
                                    />
                                    <UserIcon size={16} className="absolute right-3 top-9 text-gray-400 pointer-events-none" />
                                </div>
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
                    </div>
                    
                    {/* Sticky Footer Action Buttons (Part of the form) */}
                    <div className="flex-shrink-0 bg-white p-6 border-t border-gray-200 flex justify-end space-x-3 shadow-top-md">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 transition-all duration-200 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit" 
                            disabled={isSubmitting}
                            className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-all duration-200 disabled:bg-indigo-400 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <Loader size={20} className="animate-spin text-white" />
                            ) : (
                                'Save Lead'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LeadFormModal;