import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Save, X, User } from 'lucide-react';

const EditBrokerContactPage = () => {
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
        broker_name: '', 
        broker_type: '', 
        corporate_office: false, 
        retail: false,
        warehouse: false,
        land: false,
        location_covered: '', 
        remark: '', 
        city: '',
        location: '', 
        type: 'Broker'
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Common input styling class
    const inputClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-gray-50 disabled:cursor-not-allowed";
    const selectClass = inputClass;
    const labelClass = "block text-sm font-medium text-gray-700";
    const checkboxLabelClass = "text-sm font-medium text-gray-700 ml-2";
    const checkboxContainerClass = "flex items-center p-2 border border-gray-200 rounded-lg bg-white shadow-sm h-11";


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
                    type: data.type || 'Broker' 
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
        const { id, value, type, checked } = e.target;
        // Handle checkboxes separately
        setFormData(prev => ({ 
            ...prev, 
            [id]: type === 'checkbox' ? checked : value 
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // Reconstruct nested data for submission
        const { city, location, ...rest } = formData;
        const dataToSend = {
            ...rest,
            location_details: {
                city: city,
                location: location
            },
            type: 'Broker'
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
            
            navigate('/contacts/broker'); 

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
                <User className="mr-3" /> Edit Broker Contact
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
                            
                            {/* First Name */}
                            <div className="space-y-1">
                                <label htmlFor="first_name" className={labelClass}>First Name *</label>
                                <input id="first_name" type="text" required value={formData.first_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Last Name */}
                            <div className="space-y-1">
                                <label htmlFor="last_name" className={labelClass}>Last Name *</label>
                                <input id="last_name" type="text" required value={formData.last_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                            
                            {/* Designation */}
                            <div className="space-y-1">
                                <label htmlFor="designation" className={labelClass}>Designation</label>
                                <input id="designation" type="text" value={formData.designation} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Department */}
                            <div className="space-y-1">
                                <label htmlFor="department" className={labelClass}>Department</label>
                                <input id="department" type="text" value={formData.department} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Contact No. */}
                            <div className="space-y-1">
                                <label htmlFor="contact_no" className={labelClass}>Contact No. *</label>
                                <input id="contact_no" type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Alternate No. */}
                            <div className="space-y-1">
                                <label htmlFor="alternate_no" className={labelClass}>Alternate No.</label>
                                <input id="alternate_no" type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Email ID */}
                            <div className="space-y-1">
                                <label htmlFor="email_id" className={labelClass}>Email ID *</label>
                                <input id="email_id" type="email" required value={formData.email_id} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* LinkedIn Link */}
                            <div className="space-y-1">
                                <label htmlFor="linkedin_link" className={labelClass}>LinkedIn Link</label>
                                <input id="linkedin_link" type="url" value={formData.linkedin_link} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Basic Information (Broker Specific) */}
                    <div className="p-4 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Broker Specific Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            {/* Broker Name / Company */}
                            <div className="space-y-1">
                                <label htmlFor="broker_name" className={labelClass}>Broker Name / Company *</label>
                                <input id="broker_name" type="text" required value={formData.broker_name} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Broker Type */}
                            <div className="space-y-1">
                                <label htmlFor="broker_type" className={labelClass}>Broker Type *</label>
                                <select id="broker_type" required value={formData.broker_type} onChange={handleInputChange} disabled={isSubmitting} className={selectClass}>
                                    <option value="">Select Type *</option>
                                    <option value="Individual">Individual</option>
                                    <option value="Firm">Firm</option>
                                </select>
                            </div>
                        </div>
                        
                        <h4 className="text-md font-semibold text-gray-700 mt-4 mb-2">Property Specialization</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            
                            {/* Corporate Office Checkbox */}
                            <div className={checkboxContainerClass}>
                                <input id="corporate_office" type="checkbox" checked={formData.corporate_office} onChange={handleInputChange} disabled={isSubmitting} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                                <label htmlFor="corporate_office" className={checkboxLabelClass}>Corporate Office</label>
                            </div>

                            {/* Retail Checkbox */}
                            <div className={checkboxContainerClass}>
                                <input id="retail" type="checkbox" checked={formData.retail} onChange={handleInputChange} disabled={isSubmitting} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                                <label htmlFor="retail" className={checkboxLabelClass}>Retail</label>
                            </div>

                            {/* Warehouse Checkbox */}
                            <div className={checkboxContainerClass}>
                                <input id="warehouse" type="checkbox" checked={formData.warehouse} onChange={handleInputChange} disabled={isSubmitting} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                                <label htmlFor="warehouse" className={checkboxLabelClass}>Warehouse</label>
                            </div>

                            {/* Land Checkbox */}
                            <div className={checkboxContainerClass}>
                                <input id="land" type="checkbox" checked={formData.land} onChange={handleInputChange} disabled={isSubmitting} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                                <label htmlFor="land" className={checkboxLabelClass}>Land</label>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            
                            {/* Location Covered */}
                            <div className="space-y-1">
                                <label htmlFor="location_covered" className={labelClass}>Location/Area Covered *</label>
                                <input id="location_covered" type="text" required value={formData.location_covered} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Remark */}
                            <div className="space-y-1">
                                <label htmlFor="remark" className={labelClass}>Remark *</label>
                                <input id="remark" type="text" required value={formData.remark} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Location Details */}
                    <div className="p-4 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Location Details (Base)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            {/* City */}
                            <div className="space-y-1">
                                <label htmlFor="city" className={labelClass}>City *</label>
                                <input id="city" type="text" required value={formData.city} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>

                            {/* Location */}
                            <div className="space-y-1">
                                <label htmlFor="location" className={labelClass}>Location (Base Schema Area)</label>
                                <input id="location" type="text" value={formData.location} onChange={handleInputChange} disabled={isSubmitting} className={inputClass} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts/broker')}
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

export default EditBrokerContactPage;
