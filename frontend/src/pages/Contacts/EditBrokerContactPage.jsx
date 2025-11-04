// client/src/pages/Contacts/EditBrokerContactPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Save, X, Briefcase, ArrowLeft } from 'lucide-react';
import axios from 'axios'; 

// CRITICAL FIX 1: Base URL must use the proxy /api prefix
const API_BASE_URL = '/api/contacts'; 
const CONTACT_TYPE_DISCRIMINATOR = 'Broker';

// Shared UI Styles (assumed defined correctly)
const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed";
const selectClass = inputClass;
const labelClass = "block text-sm font-medium text-gray-700";

// --- Custom FormInput Component (Corrected for Checkbox/Select) ---
const FormInput = ({ id, label, required = false, value, onChange, type = 'text', disabled, children, isTextarea = false, ...props }) => {
    const isSelect = type === 'select';
    const isCheckbox = type === 'checkbox';

    const handleCheckboxChange = (e) => {
        // Handles boolean state for checkboxes
        onChange({ target: { id: e.target.id, value: e.target.checked } });
    };
    
    const inputElement = isSelect ? (
        <select id={id} name={id} value={value || ''} onChange={onChange} required={required} disabled={disabled} className={selectClass} {...props}>
            <option value="" disabled>Select {label}</option>
            {children}
        </select>
    ) : isCheckbox ? (
        <input id={id} name={id} type="checkbox" checked={value || false} onChange={handleCheckboxChange} disabled={disabled} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
    ) : isTextarea ? (
         <textarea id={id} name={id} value={value || ''} onChange={onChange} required={required} disabled={disabled} className={inputClass} rows="2" {...props} />
    ) : (
        <input id={id} name={id} type={type} value={value || (type === 'number' ? '' : '')} onChange={onChange} required={required} disabled={disabled} className={inputClass} {...props} />
    );

    return (
        <div className={isCheckbox ? "flex items-center p-2 border border-gray-200 rounded-lg bg-white shadow-sm h-11" : "space-y-1"}>
            {/* Label position adjustment */}
            {isCheckbox ? (
                <>
                    {inputElement}
                    <label htmlFor={id} className="text-sm font-medium text-gray-700 ml-2">{label}</label>
                </>
            ) : (
                <>
                    <label htmlFor={id} className={labelClass}>
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                    {inputElement}
                </>
            )}
        </div>
    );
};


const EditBrokerContactPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    // Define all FLAT fields required by the Mongoose Contact schema
    const initialFormData = {
        first_name: '', last_name: '', designation: '', department: '',
        contact_no: '', alternate_no: '', email: '', linkedin: '', 
        company_name: '', industry: city: '', location: '', // CRITICAL: FLAT location fields

        // Broker Specific Fields
        broker_type: '', 
        corporate_office: false, // Boolean
        retail: false, // Boolean
        warehouse: false, // Boolean
        land: false, // Boolean
        location_covered: '', 
        remark: '', 
        
        // Audit/Flow Fields
        contact_type: CONTACT_TYPE_DISCRIMINATOR,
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
                const response = await axios.get(`${API_BASE_URL}/${id}`);
                const data = response.data;
                
                // CRITICAL FIX: Map fetched data to clean, flat form state
                setFormData({
                    ...initialFormData,
                    ...data,
                    // Ensure booleans are loaded correctly
                    corporate_office: !!data.corporate_office, 
                    retail: !!data.retail,
                    warehouse: !!data.warehouse,
                    land: !!data.land,
                    is_pending: !!data.is_pending, 
                    email: data.email || data.email_id || '', // Safety check for schema mismatch
                    linkedin: data.linkedin || data.linkedin_link || '',
                });

            } catch (err) {
                const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch contact details.';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };
        fetchContact();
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

        // Data is sent as a flat object (CRITICAL: Matches Mongoose schema)
        const dataToSend = { ...formData };
        delete dataToSend.is_pending; 
        delete dataToSend._id; 
        
        try {
            const response = await axios.put(`${API_BASE_URL}/${id}`, dataToSend);
            
            let message = '';
            // Check status codes for success (200 OK or 202 Accepted)
            if (response.status === 202) { 
                message = 'Success! Update request submitted for approval.';
            } else if (response.status === 200) {
                message = 'Broker Contact updated successfully!';
            } else {
                throw new Error(response.data?.message || 'Failed to update contact.');
            }
            
            alert(message);
            navigate('/contacts/Broker', { replace: true }); 

        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message;
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Render Logic ---
    const disableForm = isSubmitting || formData.is_pending;

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /> <span className="ml-3 text-lg text-indigo-600">Loading Broker contact...</span></div>;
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
            <button onClick={() => navigate('/contacts/Broker')} className="mb-4 text-sm font-semibold flex items-center text-indigo-600 hover:text-indigo-800">
                <ArrowLeft size={16} className="mr-1" /> Back to Broker List
            </button>
            <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center">
                <Briefcase className="mr-3 text-indigo-600" /> Edit Broker Contact
            </h2>
            
            {formData.is_pending && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg relative mb-4">
                    <p className="text-sm font-medium">This record is **locked** and pending Admin approval for an earlier request.</p>
                </div>
            )}
            
            {error && ( /* Error display */)}

            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    
                    {/* Section 1: Contact Information (Base Fields) */}
                    <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-semibold text-blue-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="first_name" label="First Name" required value={formData.first_name} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="last_name" label="Last Name" required value={formData.last_name} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="email" label="Email" type="email" required value={formData.email} onChange={handleInputChange} disabled={disableForm} /> 
                            <FormInput id="linkedin" label="LinkedIn Link" type="url" value={formData.linkedin} onChange={handleInputChange} disabled={disableForm} /> 
                        </div>
                    </div>

                    {/* Section 2: Broker Specific Information */}
                    <div className="p-4 rounded-lg border border-green-200 bg-green-50">
                        <h3 className="text-lg font-semibold text-green-800 border-b pb-2 mb-4">Broker Specific Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            {/* Broker Type Select (Required) */}
                            <FormInput id="broker_type" label="Broker Type" type="select" required value={formData.broker_type} onChange={handleInputChange} disabled={disableForm}>
                                <option value="Individual">Individual</option>
                                <option value="Firm">Firm</option>
                            </FormInput>

                            {/* Location Covered (Required) */}
                            <FormInput id="location_covered" label="Location/Area Covered" required value={formData.location_covered} onChange={handleInputChange} disabled={disableForm} />
                        </div>
                        
                        <h4 className="text-md font-semibold text-green-800 mt-4 mb-2">Property Specialization</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            
                            {/* Checkboxes */}
                            <FormInput id="corporate_office" label="Corporate Office" type="checkbox" value={formData.corporate_office} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="retail" label="Retail" type="checkbox" value={formData.retail} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="warehouse" label="Warehouse" type="checkbox" value={formData.warehouse} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="land" label="Land" type="checkbox" value={formData.land} onChange={handleInputChange} disabled={disableForm} />
                        </div>
                        
                        <div className="grid grid-cols-1 mt-4">
                            {/* Remark (Textarea) */}
                            <FormInput id="remark" label="Remark" value={formData.remark} onChange={handleInputChange} disabled={disableForm} isTextarea rows="2" />
                        </div>
                    </div>

                    {/* Section 3: Location Details (Base Schema) */}
                    <div className="p-4 rounded-lg border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-semibold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} disabled={disableForm} />
                            <FormInput id="location" label="Location (Area)" value={formData.location} onChange={handleInputChange} disabled={disableForm} />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts/Broker', { replace: true })}
                        disabled={isSubmitting}
                        className="py-2.5 px-6 rounded-lg font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                    >
                        <X className="w-5 h-5 inline-block mr-1.5" />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={disableForm} // Disable if submitting or pending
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

export default EditBrokerContactPage;