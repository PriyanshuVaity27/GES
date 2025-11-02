// /src/pages/Leads/EditLeadPage.jsx (FIXED)

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Edit3, ArrowLeft, Loader, User } from 'lucide-react'; 

const API_BASE_URL = 'http://localhost:5000/api/leads';
const USERS_API_URL = 'http://localhost:5000/api/users';

// Helper function to format dates from API (ISO string) to "YYYY-MM-DD" for input
const formatApiDate = (dateString) => {
    if (!dateString) return "";
    try {
        return new Date(dateString).toISOString().substring(0, 10);
    } catch (e) { return ""; }
};

// --- Reusable FormInput Component (CORRECTED VOID ELEMENT LOGIC) ---
const FormInput = ({ id, label, type = 'text', required = false, children, placeholder, value, readOnly, rows, isSubmitting, onChange, options, ...props }) => {
    
    const isSelect = type === 'select';
    const isTextarea = type === 'textarea';
    const inputType = type === 'number' ? 'number' : type;

    return (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {isSelect ? (
                <select 
                    id={id} 
                    name={id}
                    onChange={onChange} 
                    required={required} 
                    value={value || ''} 
                    disabled={isSubmitting || readOnly}
                    className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 disabled:bg-gray-100 disabled:opacity-70"
                    {...props} 
                >
                    {children}
                    {id === 'lead_managed_by' && (
                        <>
                            <option value="" disabled>Select Manager</option>
                            {options && options.map(user => (
                                <option key={user._id} value={user._id}>
                                    {user.username} ({user.role})
                                </option>
                            ))}
                        </>
                    )}
                </select>
            ) : isTextarea ? (
                <textarea
                    id={id} 
                    name={id}
                    onChange={onChange} 
                    required={required} 
                    value={value || ''} 
                    rows={rows} 
                    disabled={isSubmitting || readOnly}
                    className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white text-gray-800 disabled:bg-gray-100 disabled:opacity-70"
                    {...props} 
                />
            ) : (
                // FIX: Input element rendered without children
                <input 
                    id={id} 
                    name={id}
                    type={inputType} 
                    onChange={onChange} 
                    required={required} 
                    value={value || (inputType === 'number' ? '' : '')} 
                    readOnly={readOnly}
                    placeholder={placeholder}
                    disabled={isSubmitting || readOnly}
                    className={`mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 ${readOnly ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'} disabled:bg-gray-100 disabled:opacity-70`}
                    {...props} 
                />
            )}
        </div>
    );
};
// --- END FormInput ---


const EditLeadPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate(); 
    
    const [formData, setFormData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [availableUsers, setAvailableUsers] = useState([]);
    
    const outletContext = useOutletContext() || {};
    const { triggerMasterRefresh } = outletContext; 

    // --- Fetch Lead Data & Users ---
    useEffect(() => {
        const fetchDependencies = async () => {
            // ... (Fetching logic remains the same, ensuring correct formatting)
            try {
                const token = localStorage.getItem('userToken');
                const headers = { 'Authorization': `Bearer ${token}` };

                const leadResponse = await fetch(`${API_BASE_URL}/${id}`, { headers });
                if (!leadResponse.ok) throw new Error('Failed to fetch lead data or access denied.');
                const data = await leadResponse.json();
                
                const usersResponse = await fetch(USERS_API_URL, { headers });
                if (usersResponse.ok) {
                    setAvailableUsers(await usersResponse.json());
                }

                const formattedData = {
                    ...data,
                    inquiry_date: formatApiDate(data.inquiry_date),
                    first_contact_date: formatApiDate(data.first_contact_date),
                    last_contact_date: formatApiDate(data.last_contact_date),
                    action_date: formatApiDate(data.action_date),
                    lead_managed_by: data.lead_managed_by?._id || data.lead_managed_by,
                    options_shared: data.options_shared || 'No',
                    transaction_type: data.transaction_type || 'Lease',
                    status: data.status || 'New',
                };
                
                setFormData(formattedData);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDependencies();
    }, [id]);

    // Universal handler to update form state
    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        setFormData(prevData => ({ 
            ...prevData, 
            [id]: type === 'number' && value !== '' ? Number(value) : value
        }));
    };

    // Handle UPDATE (PUT) request
    const handleSubmit = async (e) => {
        e.preventDefault();
        // ... (Submission logic remains the same)
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);
        
        if (!formData.lead_managed_by || !formData.client_company || !formData.city) {
            setError("Please fill all required fields (marked with *).");
            setIsSubmitting(false);
            return;
        }

        const dataToSend = Object.keys(formData).reduce((acc, key) => {
            const value = formData[key];
            if (key !== 'isPending' && key !== 'createdBy' && key !== 'ownerBossId' && key !== 'inquiry_no' && value !== null && value !== '') {
                acc[key] = value;
            }
            return acc;
        }, {});

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT', 
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();

            if (!response.ok && response.status !== 202) {
                throw new Error(result.message || 'Failed to update lead.');
            }
            
            alert(`Success: ${result.message}`);
            
            if (triggerMasterRefresh) triggerMasterRefresh();
            
            navigate('/leads/all');

        } catch (error) {
            console.error('Error updating lead:', error.message);
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Render Logic ---
    if (isLoading) {
        return <div className="p-10 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Lead Data...</div>;
    }
    if (error && !formData) { 
        return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    }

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
                        <button onClick={() => navigate(-1)} className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors" disabled={isSubmitting}>
                            <ArrowLeft size={16} className="mr-1" /> Back to Leads
                        </button>
                        <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Lead</h2>
                        <p className="text-sm text-gray-500">Inquiry No: {formData.inquiry_no}</p>
                        {formData.isPending && (
                             <span className="text-sm font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mt-2 inline-block">
                                This lead is currently pending Admin review for another action.
                             </span>
                        )}
                    </div>
                </div>

                {/* Form Content */}
                {formData && (
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-6">
                            {/* Error Display */}
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                    <span className="block sm:inline">Update Error: {error}</span>
                                </div>
                            )}

                            {/* 1. BASIC INFORMATION */}
                            <div className="p-5 rounded-xl border border-blue-200 bg-blue-50">
                                <h3 className="text-lg font-bold text-blue-800 mb-4 font-sans">Basic Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="relative">
                                        <FormInput id="inquiry_no" label="Inquiry No." value={formData.inquiry_no} readOnly type="text" isSubmitting={isSubmitting} onChange={handleInputChange} />
                                        <Edit3 size={16} className="absolute right-3 top-9 text-gray-400" />
                                    </div>
                                    <div className="relative">
                                        <FormInput id="inquiry_date" label="Inquiry Date" type="date" value={formData.inquiry_date} onChange={handleInputChange} required isSubmitting={isSubmitting} />
                                        <Calendar size={18} className="absolute right-3 top-9 text-gray-500 pointer-events-none" />
                                    </div>
                                    <FormInput id="client_company" label="Client Company" value={formData.client_company} onChange={handleInputChange} required placeholder="Client Company *" isSubmitting={isSubmitting} />
                                </div>
                            </div>

                            {/* 2. CONTACT DETAILS */}
                            <div className="p-5 rounded-xl border border-green-200 bg-green-50">
                                <h3 className="text-lg font-bold text-green-800 mb-4 font-sans">Contact Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <FormInput id="contact_person" label="Contact Person" value={formData.contact_person} onChange={handleInputChange} required placeholder="Full Name *" isSubmitting={isSubmitting} />
                                    <FormInput id="contact_no" label="Contact No." type="tel" value={formData.contact_no} onChange={handleInputChange} required placeholder="Contact No. *" isSubmitting={isSubmitting} />
                                    <FormInput id="email" label="Email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="Email *" isSubmitting={isSubmitting} />
                                    <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <div className="relative">
                                        <FormInput id="lead_managed_by" label="Lead Managed By" value={formData.lead_managed_by} onChange={handleInputChange} required isSubmitting={isSubmitting} type="select" options={availableUsers} />
                                        <User size={16} className="absolute right-3 top-9 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                            
                            {/* 3. PROPERTY REQUIREMENTS */}
                            <div className="p-5 rounded-xl border border-purple-200 bg-purple-50">
                                <h3 className="text-lg font-bold text-purple-800 mb-4">Property Requirements</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <FormInput id="types_of_spaces" label="Type of Space" type="select" value={formData.types_of_spaces} onChange={handleInputChange} required isSubmitting={isSubmitting}>
                                        <option value="">Select Type</option>
                                        <option value="Office">Office</option>
                                        <option value="Retail">Retail</option>
                                        <option value="Warehouse">Warehouse</option>
                                        <option value="Coworking">Coworking</option>
                                        <option value="Industrial">Industrial</option>
                                        <option value="Land">Land</option>
                                        <option value="Other">Other</option>
                                    </FormInput>
                                    <FormInput id="space_requirement" label="Space Requirement (sqft)" type="number" value={formData.space_requirement} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="transaction_type" label="Transaction Type" type="select" value={formData.transaction_type} onChange={handleInputChange} required isSubmitting={isSubmitting}>
                                        <option value="Lease">Lease</option>
                                        <option value="Sale">Sale</option>
                                        <option value="Both">Both</option>
                                    </FormInput>
                                    <FormInput id="budget" label="Budget (INR)" type="number" value={formData.budget} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="city" label="City" value={formData.city} onChange={handleInputChange} required isSubmitting={isSubmitting} />
                                    <FormInput id="location_preference" label="Location Preference" value={formData.location_preference} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                </div>
                            </div>

                            {/* 4. LEAD MANAGEMENT & STATUS */}
                            <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50">
                                <h3 className="text-lg font-bold text-indigo-800 mb-4">Lead Management & Status</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <FormInput id="status" label="Status" type="select" value={formData.status} onChange={handleInputChange} required isSubmitting={isSubmitting}>
                                        <option value="New">New</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Qualified">Qualified</option>
                                        <option value="Closed Won">Closed Won</option>
                                        <option value="Closed Lost">Closed Lost</option>
                                    </FormInput>
                                    <FormInput id="first_contact_date" label="First Contact Date" type="date" value={formData.first_contact_date} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="last_contact_date" label="Last Contact Date" type="date" value={formData.last_contact_date} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="action_date" label="Next Action Date" type="date" value={formData.action_date} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="next_action_plan" label="Next Action Plan" value={formData.next_action_plan} onChange={handleInputChange} isSubmitting={isSubmitting} />
                                    <FormInput id="options_shared" label="Options Shared" type="select" value={formData.options_shared} onChange={handleInputChange} isSubmitting={isSubmitting}>
                                        <option value="No">No</option>
                                        <option value="Yes">Yes</option>
                                    </FormInput>
                                </div>
                                <div className="mt-6">
                                    <FormInput id="remark" label="Additional Information / Remark" type="textarea" value={formData.remark} onChange={handleInputChange} rows="3" placeholder="Any additional notes..." isSubmitting={isSubmitting} />
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons Footer */}
                        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={() => navigate('/leads/all')}
                                disabled={isSubmitting}
                                className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center"
                            >
                                {isSubmitting ? <Loader size={20} className="animate-spin mr-2" /> : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </motion.div>
    );
};

export default EditLeadPage;