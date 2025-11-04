// client/src/pages/Contacts/EditClientContactPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Save, X, Users, ArrowLeft } from 'lucide-react';
import axios from 'axios'; // Used for simplified API calls

// Base URL (Must match your Express mounting point)
const API_BASE_URL = 'http://localhost:5000/api/contacts'; 

// Styling classes for better readability
const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed";
const labelClass = "block text-sm font-medium text-gray-700";

// --- Custom FormInput Component (Simplified) ---
const FormInput = ({ id, label, required = false, value, onChange, type = 'text', disabled, ...props }) => (
    <div className="space-y-1">
        <label htmlFor={id} className={labelClass}>
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input 
            id={id} 
            name={id} 
            type={type} 
            value={value || (type === 'number' ? '' : '')} 
            onChange={onChange} 
            required={required} 
            disabled={disabled}
            className={inputClass} 
            {...props} 
        />
    </div>
);


const EditClientContactPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    // Get refresh function from the MasterPage context
    const { fetchCounts } = useOutletContext(); 
    
    // Define all relevant fields for the Client Discriminator
    const initialFormData = {
        first_name: '', last_name: '', designation: '', department: '',
        contact_no: '', alternate_no: '', email_id: '', linkedin_link: '', 
        company_name: '', industry: '', 
        location_details: { city: '', location: '' },
        type: 'Client', // Used for display only, cannot be updated via PUT
        is_pending: false, // Flag for display purposes
    };

    const [formData, setFormData] = useState(initialFormData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // --- Data Fetching (GET /api/contacts/:id) ---
    useEffect(() => {
        const fetchContact = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('userToken');

                const response = await axios.get(`${API_BASE_URL}/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                const data = response.data;
                
                // CRITICAL: Flatten and map fetched data to form state structure
                setFormData({
                    ...initialFormData,
                    ...data,
                    // Handle nested object structure for the form
                    location_details: { 
                        city: data.location_details?.city || '',
                        location: data.location_details?.location || '',
                    },
                    email_id: data.email_id || '', // Ensure correct key is used
                    linkedin_link: data.linkedin_link || '', // Ensure correct key is used
                    is_pending: data.is_pending || false, // Capture pending status
                });

            } catch (err) {
                // Catches 404/403 errors from the controller's mapServiceErrorToHttpStatus
                const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch contact details.';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchContact();
        }
    }, [id]);

    // Handles flat fields
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        
        // Handle nested location_details fields
        if (id === 'city' || id === 'location') {
            setFormData(prev => ({
                ...prev,
                location_details: { ...prev.location_details, [id]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };

    // --- Form Submission (PUT /api/contacts/:id) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // Prepare data: Ensure nested fields are flattened for the PUT request body, 
        // as the backend service expects them on the root level for update, except for location_details.
        const dataToSend = {
            ...formData,
            // Use the nested object for location_details as defined in Mongoose model
            location_details: formData.location_details
        };
        
        // Remove transient/immutable fields before sending
        delete dataToSend.is_pending;
        delete dataToSend._id; 
        
        try {
            const token = localStorage.getItem('userToken');
            
            const response = await axios.put(`${API_BASE_URL}/${id}`, dataToSend, {
                 headers: { Authorization: `Bearer ${token}` }
            });
            
            let message = '';
            
            // Handle 200 OK (Admin) or 202 Accepted (Employee Pending Action)
            if (response.status === 202) { 
                message = 'Success! Update request submitted for approval.';
            } else if (response.status === 200) {
                message = 'Contact updated successfully!';
            }
            
            alert(message);
            
            // Trigger MasterPage/List page to refresh its counts/data
            if (fetchCounts) fetchCounts(); 
            
            // Navigate back to the client list (Path: /contacts/client)
            navigate('/contacts/client', { replace: true });

        } catch (err) {
            // Display error message from backend (400, 403, 404)
            const errorMessage = err.response?.data?.message || err.message || 'An unknown error occurred.';
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Render Logic ---
    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /> <span className="ml-3 text-lg text-indigo-600">Loading contact details...</span></div>;
    }

    if (error && !loading) {
        return (
            <div className="p-6 bg-red-100 rounded-xl border border-red-400 text-red-700 text-center">
                <h3 className="font-bold text-xl mb-2">Access Error</h3>
                <p>{error}</p>
                <button onClick={() => navigate(-1)} className="mt-4 text-sm font-semibold flex items-center mx-auto text-red-700 hover:text-red-900">
                    <ArrowLeft size={16} className="mr-1" /> Go Back
                </button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-2xl border border-gray-200"
        >
            <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center">
                <Users className="mr-3 text-indigo-600" /> Edit {formData.type} Contact
            </h2>
             {formData.is_pending && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg relative mb-4">
                    <p className="text-sm font-medium">This contact is currently **locked** and pending Admin approval for an earlier request.</p>
                </div>
            )}
            
            {/* Error display */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    
                    {/* Section 1: Contact Information */}
                    <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-semibold text-blue-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="first_name" label="First Name" required value={formData.first_name} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="last_name" label="Last Name" required value={formData.last_name} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="email_id" label="Email" type="email" required value={formData.email_id} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} /> 
                            <FormInput id="linkedin_link" label="LinkedIn Link" type="url" value={formData.linkedin_link} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} /> 
                        </div>
                    </div>

                    {/* Section 2: Client Specific Information (Discriminator Fields) */}
                    <div className="p-4 rounded-lg border border-green-200 bg-green-50">
                        <h3 className="text-lg font-semibold text-green-800 border-b pb-2 mb-4">Client Specific Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="company_name" label="Company Name" required value={formData.company_name} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                            <FormInput id="industry" label="Industry" required value={formData.industry} onChange={handleInputChange} disabled={isSubmitting || formData.is_pending} />
                        </div>
                    </div>

                    {/* Section 3: Location Details */}
                    <div className="p-4 rounded-lg border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-semibold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nested Field Handling */}
                            <FormInput 
                                id="city" 
                                label="City" 
                                required 
                                value={formData.location_details.city} 
                                onChange={handleInputChange} 
                                disabled={isSubmitting || formData.is_pending} 
                            />
                            <FormInput 
                                id="location" 
                                label="Location" 
                                value={formData.location_details.location} 
                                onChange={handleInputChange} 
                                disabled={isSubmitting || formData.is_pending} 
                            />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts/client', { replace: true })}
                        disabled={isSubmitting}
                        className="py-2.5 px-6 rounded-lg font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                    >
                        <X className="w-5 h-5 inline-block mr-1.5" />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting || formData.is_pending} // Disable if submitting OR pending
                        className="py-2.5 px-6 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition flex items-center disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin mr-1.5" />
                        ) : (
                            <Save className="w-5 h-5 mr-1.5" />
                        )}
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </motion.div>
    );
};

export default EditClientContactPage;