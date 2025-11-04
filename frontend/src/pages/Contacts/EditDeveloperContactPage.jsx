// client/src/pages/EditDeveloperContactPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Save, X, Building, ArrowLeft } from 'lucide-react';
import axios from 'axios'; 

// CRITICAL FIX: Base URL must use the proxy /api prefix (relative path)
const API_BASE_URL = '/api/contacts'; 

// Developer Discriminator Types (using unique names for consistency)
const DEVELOPER_TYPES = ['DeveloperCorporate', 'DeveloperCoworking', 'DeveloperWarehouse', 'DeveloperMall'];

// Styling and FormInput components remain the same (assumed correct)
const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed";
const labelClass = "block text-sm font-medium text-gray-700";

const FormInput = ({ id, label, required = false, value, onChange, type = 'text', disabled, children, ...props }) => {
    const isSelect = type === 'select';
    
    return (
        <div className="space-y-1">
            <label htmlFor={id} className={labelClass}>
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {isSelect ? (
                <select id={id} name={id} value={value || ''} onChange={onChange} required={required} disabled={disabled} className={inputClass} {...props} >
                    <option value="" disabled>Select {label}</option>
                    {children}
                </select>
            ) : (
                <input id={id} name={id} type={type} onChange={onChange} required={required} disabled={disabled}
                    value={value || (type === 'number' ? '' : '')} className={inputClass} {...props} 
                />
            )}
        </div>
    );
};


const EditDeveloperContactPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    // Initial state matching the flattened schema fields
    const initialFormData = {
        first_name: '', last_name: '', designation: '', department: '',
        contact_no: '', alternate_no: '', email: '', linkedin: '', 
        company_name: '', industry: '', city: '', location: '',
        developer_type: '', 
        developer_rating: '', 
        projects_completed: 0, 
        specialty_area: '', 
        is_pending: false, 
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
                // Rely on Axios interceptor for JWT token
                const response = await axios.get(`${API_BASE_URL}/${id}`);
                const data = response.data;
                
                setFormData({
                    ...initialFormData,
                    ...data,
                    is_pending: data.isPending || data.is_pending || false, // Check both snake/camel for safety
                });

            } catch (err) {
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

    // Handles input changes (simple flat structure)
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    // --- Form Submission (PUT /api/contacts/:id) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const dataToSend = { ...formData };
        delete dataToSend.is_pending; // Do not send immutable workflow fields
        delete dataToSend._id; 
        
        try {
            const response = await axios.put(`${API_BASE_URL}/${id}`, dataToSend);
            
            let message = '';
            
            // CRITICAL FIX: The navigate must occur outside the submission logic's success handler
            if (response.status === 202) { 
                message = 'Success! Update request submitted for approval.';
            } else if (response.status === 200) {
                message = 'Developer Contact updated successfully!';
            } else {
                throw new Error(response.data?.message || 'Failed to update contact.');
            }
            
            alert(message);
            // FIX: Ensure clean navigation back to the list page
            navigate('/contacts/Developer', { replace: true }); 

        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message;
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Render Logic ---
    const isLocked = isSubmitting || formData.is_pending;

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /> <span className="ml-3 text-lg text-indigo-600">Loading developer contact...</span></div>;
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
            <button onClick={() => navigate('/contacts/Developer')} className="mb-4 text-sm font-semibold flex items-center text-indigo-600 hover:text-indigo-800">
                <ArrowLeft size={16} className="mr-1" /> Back to Developer List
            </button>
            <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center">
                <Building className="mr-3 text-indigo-600" /> Edit {formData.developer_type || formData.type} Contact
            </h2>
            
            {formData.is_pending && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg relative mb-4">
                    <p className="text-sm font-medium">This record is **locked** and pending Admin approval for an earlier request.</p>
                </div>
            )}
            
            {error && ( /* ... Error display ... */)}

            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    
                    {/* Section 1: Contact Information */}
                    <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-semibold text-blue-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="first_name" label="First Name" required value={formData.first_name} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="last_name" label="Last Name" required value={formData.last_name} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="email" label="Email" type="email" required value={formData.email} onChange={handleInputChange} disabled={isLocked} /> 
                            <FormInput id="linkedin" label="LinkedIn Link" type="url" value={formData.linkedin} onChange={handleInputChange} disabled={isLocked} /> 
                        </div>
                    </div>

                    {/* Section 2: Developer Specific Information (Discriminator Fields) */}
                    <div className="p-4 rounded-lg border border-green-200 bg-green-50">
                        <h3 className="text-lg font-semibold text-green-800 border-b pb-2 mb-4">Developer Specific Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <FormInput id="developer_company_name" label="Developer Company Name" required value={formData.developer_company_name} onChange={handleInputChange} disabled={isLocked} />
                            
                            {/* Developer Type Select - Must be disabled in edit mode */}
                            <FormInput id="developer_type" label="Developer Type" type="select" required value={formData.developer_type} onChange={handleInputChange} disabled={true}> 
                                <option value="" disabled>Select Type *</option>
                                {DEVELOPER_TYPES.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </FormInput>

                            <FormInput id="developer_rating" label="Developer Rating" value={formData.developer_rating} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="projects_completed" label="Projects Completed" type="number" value={formData.projects_completed} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="specialty_area" label="Specialty Area" value={formData.specialty_area} onChange={handleInputChange} disabled={isLocked} />
                            
                        </div>
                    </div>

                    {/* Section 3: Location Details */}
                    <div className="p-4 rounded-lg border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-semibold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} disabled={isLocked} />
                            <FormInput id="location" label="Location" value={formData.location} onChange={handleInputChange} disabled={isLocked} />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts/Developer', { replace: true })}
                        disabled={isSubmitting}
                        className="py-2.5 px-6 rounded-lg font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                    >
                        <X className="w-5 h-5 inline-block mr-1.5" />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isLocked} // Disable if submitting or pending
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

export default EditDeveloperContactPage;