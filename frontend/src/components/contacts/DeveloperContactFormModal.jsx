import React, { useState, useEffect } from 'react'; 
import { X, Code, Loader2 } from 'lucide-react'; // Added Loader2

// Define API URL
const API_BASE_URL = 'http://localhost:5000/api/contacts'; 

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

const DeveloperContactFormModal = ({ isOpen, onClose, onSubmitSuccess }) => { 
    const initialFormData = {
        first_name: '', last_name: '', designation: '', department: '',
        contact_no: '', alternate_no: '', email_id: '', linkedin_link: '', // FIX: Use email_id, linkedin_link
        // FIX: Use Mongoose discriminator fields
        developer_name: '', // Mongoose field
        developer_type: '', // Mongoose field
        city: '', location: ''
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
        setFormData({ ...formData, [e.target.id]: e.target.value }); // FIX: Use e.target.id
    };

    const handleSubmit = async (e) => { 
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        // Basic frontend validation
        if (!formData.first_name || !formData.last_name || !formData.contact_no || !formData.email_id || !formData.developer_name || !formData.developer_type || !formData.city) {
            setError("Please fill in all required fields marked with *.");
            setIsSubmitting(false);
            return;
        }


        try {
            const token = localStorage.getItem('userToken');
            if (!token) {
                throw new Error('Authentication error. Please log in again.');
            }

            // Reconstruct nested location data for submission
            const { city, location, ...rest } = formData;
            const dataToSend = {
                ...rest,
                // CRITICAL FIX: Use 'type' as discriminator key
                type: 'Developer', 
                location_details: {
                    city: city,
                    location: location
                }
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
                throw new Error(result.message || 'Failed to create developer contact.');
            }

            onSubmitSuccess(result.contact); 
            alert('Developer contact created successfully!');
            onClose(); 

        } catch (err) {
            console.error("Error creating contact:", err);
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">

                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Code size={20} className="mr-3" /> Add Developer Contact</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition disabled:opacity-50" aria-label="Close Form"><X size={24} /></button>
                </div>

                {/* Form makes body scrollable */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-grow">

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
                            <FormInput id="email_id" label="Email ID" type="email" required value={formData.email_id} onChange={handleInputChange} />
                            <FormInput id="linkedin_link" label="LinkedIn Link" value={formData.linkedin_link} onChange={handleInputChange} placeholder="URL" />
                        </div>
                    </div>

                    {/* 2. Basic Information (Developer Specific) */}
                    <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Developer Specific Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput id="developer_name" label="Developer Company Name" required value={formData.developer_name} onChange={handleInputChange} />
                            <FormInput id="developer_type" label="Developer Type" type="select" required value={formData.developer_type} onChange={handleInputChange}>
                                <option value="">Select Type *</option>
                                <option value="Corporate">Corporate</option>
                                <option value="Coworking">Coworking</option>
                                <option value="Warehouse">Warehouse</option>
                                <option value="Mall">Mall</option>
                            </FormInput>
                        </div>
                    </div>

                    {/* 3. Location Details */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} />
                            <FormInput id="location" label="Location" value={formData.location} onChange={handleInputChange} />
                        </div>
                    </div>
                </form>

                {/* Footer Actions */}
                <div className="flex-shrink-0 flex justify-end gap-3 p-4 border-t bg-gray-50 rounded-b-xl">
                    <button type="button" onClick={onClose} disabled={isSubmitting} className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition disabled:opacity-50">
                        Cancel
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit} 
                        disabled={isSubmitting}
                        className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px]" 
                    >
                        {isSubmitting ? <Loader2 size={18} className="animate-spin mr-1" /> : 'Save Developer'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeveloperContactFormModal;