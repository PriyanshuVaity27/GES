import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Save, X, Users2 } from 'lucide-react';

const EditOthersContactPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        designation: '',
        department: '',
        contact_no: '',
        alternate_no: '',
        email_id: '',
        linkedin_link: '',
        // Other specific fields
        company_or_name: '', 
        industry: '', 
        requirements: '', 
        remark: '', 
        // Nested fields (pulled out for easy form input)
        city: '',
        location: '', 
        type: 'Other' 
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Common input styling class
    const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-50 disabled:cursor-not-allowed";
    const labelClass = "block text-sm font-medium text-gray-700";
    const textAreaClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-50 disabled:cursor-not-allowed resize-y";


    useEffect(() => {
        const fetchContact = async () => {
            try {
                setLoading(true);
                setError(null);
                const token = localStorage.getItem('userToken');
                const response = await fetch(`/api/contacts/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.message || 'Failed to fetch contact details.');
                }
                const data = await response.json();
                
                // Map nested data to flat state for form inputs
                setFormData({
                    ...data,
                    city: data.location_details?.city || '',
                    location: data.location_details?.location || '',
                    type: data.type || 'Other' 
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchContact();
    }, [id]);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // Reconstruct nested location data for submission
        const { city, location, ...rest } = formData;
        const dataToSend = {
            ...rest,
            location_details: {
                city: city,
                location: location
            },
            type: 'Other'
        };

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`/api/contacts/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(dataToSend) 
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'Failed to update contact.');
            }

            if (response.status === 202) {
                alert('Update request submitted for approval.');
            } else {
                alert('Contact updated successfully!');
            }
            
            navigate('/contacts/others'); 

        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin" size={48} /></div>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="p-6 bg-white rounded-xl shadow-lg border border-gray-200"
        >
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                <Users2 className="mr-3" /> Edit Other Contact
            </h2>

            <form onSubmit={handleSubmit}>
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}

                <div className="space-y-6">
                    {/* Section 1: Contact Information */}
                    <div className="p-4 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <div className="space-y-1">
                                <label htmlFor="first_name" className={labelClass}>First Name *</label>
                                <input id="first_name" type="text" required value={formData.first_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="last_name" className={labelClass}>Last Name *</label>
                                <input id="last_name" type="text" required value={formData.last_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                            
                            <div className="space-y-1">
                                <label htmlFor="designation" className={labelClass}>Designation</label>
                                <input id="designation" type="text" value={formData.designation} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="department" className={labelClass}>Department</label>
                                <input id="department" type="text" value={formData.department} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="contact_no" className={labelClass}>Contact No. *</label>
                                <input id="contact_no" type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="alternate_no" className={labelClass}>Alternate No.</label>
                                <input id="alternate_no" type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="email_id" className={labelClass}>Email ID *</label>
                                <input id="email_id" type="email" required value={formData.email_id} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="linkedin_link" className={labelClass}>LinkedIn Link</label>
                                <input id="linkedin_link" type="url" value={formData.linkedin_link} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Basic Information (Other Specific) */}
                    <div className="p-4 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Other Specific Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <div className="space-y-1">
                                <label htmlFor="company_or_name" className={labelClass}>Company/Name *</label>
                                <input id="company_or_name" type="text" required value={formData.company_or_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="industry" className={labelClass}>Industry/Type *</label>
                                <input id="industry" type="text" required value={formData.industry} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                        
                        <div className="space-y-1 mt-4">
                            <label htmlFor="requirements" className={labelClass}>Requirements *</label>
                            <textarea id="requirements" required value={formData.requirements} onChange={handleInputChange} disabled={isSubmitting} rows="2" className={textAreaClass} />
                        </div>
                        
                        <div className="space-y-1 mt-4">
                            <label htmlFor="remark" className={labelClass}>Remark *</label>
                            <textarea id="remark" required value={formData.remark} onChange={handleInputChange} disabled={isSubmitting} rows="2" className={textAreaClass} />
                        </div>
                    </div>

                    {/* Section 3: Location Details */}
                    <div className="p-4 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Location Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <div className="space-y-1">
                                <label htmlFor="city" className={labelClass}>City *</label>
                                <input id="city" type="text" required value={formData.city} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="location" className={labelClass}>Location</label>
                                <input id="location" type="text" value={formData.location} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts/others')}
                        disabled={isSubmitting}
                        className="py-2.5 px-6 rounded-lg font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                    >
                        <X className="w-5 h-5 inline-block mr-1.5" />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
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

export default EditOthersContactPage;