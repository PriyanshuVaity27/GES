import React, { useState, useEffect } from 'react';
import { X, User } from 'lucide-react'; // Using User icon for Broker

// Define API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; // Adjust if needed

// --- Reusable FormInput Placeholder ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, ...props }) => (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      {type === 'select' ? (
        <select id={id} name={id} onChange={onChange} required={required} value={value} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props}>{children}</select>
      ) : type === 'textarea' ? (
        <textarea id={id} name={id} rows="3" onChange={onChange} required={required} value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
      ) : (
        <input id={id} name={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
      )}
    </div>
);

// Changed prop name to onSubmitSuccess
const BrokerContactFormModal = ({ isOpen, onClose, onSubmitSuccess }) => {
    const initialFormData = {
        // Contact Attributes
        first_name: '', last_name: '', designation: '', department: '',
        contact_no: '', alternate_no: '', email: '', linkedin: '',
        // Basic/Broker Attributes (Mapped to base schema)
        company_name: '', // Was broker_name
        industry: '',     // Mapped from 'type' dropdown
        city: '', location: ''
        // location_covered and remark removed as they don't exist in base schema
    };
    const [formData, setFormData] = useState(initialFormData);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Reset form when modal opens or closes
    useEffect(() => {
        if (!isOpen) {
            setFormData(initialFormData);
            setError('');
            setIsSubmitting(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    if (!isOpen) return null;

    const handleInputChange = (e) => {
        setError('');
        setFormData({ ...formData, [e.target.name]: e.target.value });
     };

    const handleSubmit = async (e) => {
        e?.preventDefault();
        setIsSubmitting(true);
        setError('');

        // Basic frontend validation
        if (!formData.first_name || !formData.last_name || !formData.contact_no || !formData.email || !formData.company_name || !formData.city) {
            setError("Please fill in First Name, Last Name, Broker Name/Company, Contact No, Email, and City.");
            setIsSubmitting(false);
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            if (!token) {
                throw new Error('Authentication error. Please log in again.');
            }

            const dataToSend = {
                ...formData,
                contact_type: 'Broker' // Explicitly set the type
            };

            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(dataToSend)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to create broker contact.');
            }

            onSubmitSuccess(result.contact); // Pass new contact data back
            alert('Broker contact created successfully!');
            onClose(); // Close modal on success

        } catch (err) {
            console.error("Error creating contact:", err);
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }; // End of handleSubmit

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">

                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><User size={20} className="mr-3" /> Add Broker Contact</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition disabled:opacity-50" aria-label="Close Form"><X size={24} /></button>
                </div>

                {/* Form makes body scrollable - Removed onSubmit */}
                <div className="p-6 space-y-6 overflow-y-auto flex-grow">

                    {/* Error Message Display */}
                    {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg text-sm font-medium">{error}</p>}

                    {/* 1. Contact Information */}
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput id="first_name" label="First Name" required value={formData.first_name} onChange={handleInputChange} />
                            <FormInput id="last_name" label="Last Name" required value={formData.last_name} onChange={handleInputChange} />
                            <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} />
                            <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} />
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} />
                            <FormInput id="email" label="Email ID" type="email" required value={formData.email} onChange={handleInputChange} />
                            <FormInput id="linkedin" label="LinkedIn Link" value={formData.linkedin} onChange={handleInputChange} placeholder="URL" />
                        </div>
                    </div>

                    {/* 2. Basic Information */}
                    <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Changed id/name to company_name */}
                            <FormInput id="company_name" label="Broker Name / Company" required value={formData.company_name} onChange={handleInputChange} />
                            {/* Changed id/name to industry */}
                            <FormInput id="industry" label="Broker Type" type="select" required value={formData.industry} onChange={handleInputChange}>
                                <option value="">Select Type *</option>
                                <option value="Corporate Office">Corporate Office</option>
                                <option value="Retail">Retail</option>
                                <option value="Warehouse">Warehouse</option>
                                <option value="Land">Land</option>
                                <option value="Other">Other</option>
                            </FormInput>
                        </div>
                    </div>

                    {/* 3. Location Details */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} />
                            <FormInput id="location" label="Location/Area Covered" value={formData.location} onChange={handleInputChange} placeholder="E.g., Central Delhi, Pune Industrial Belt"/>
                        </div>
                    </div>
                 </div> {/* End Form Content Div */}

                 {/* Footer Actions */}
                 <div className="flex-shrink-0 flex justify-end gap-3 p-4 border-t bg-gray-50 rounded-b-xl">
                    <button type="button" onClick={onClose} disabled={isSubmitting} className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition disabled:opacity-50">
                        Cancel
                    </button>
                    <button
                        type="button" // Use type="button"
                        onClick={handleSubmit} // Trigger submit logic onClick
                        disabled={isSubmitting}
                        className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px]"
                    >
                         {isSubmitting ? 'Saving...' : 'Save Broker'}
                    </button>
                 </div>
            </div>
        </div>
    );
};

export default BrokerContactFormModal;
