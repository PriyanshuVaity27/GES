// /src/pages/Lands/NewLandPage.jsx (CLEANED - Files Removed)

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowLeft, Loader } from 'lucide-react'; 
import FormInput from '../../components/FormInput'; 

const API_BASE_URL = 'http://localhost:5000/api/land';

const initialFormData = {
    land_parcel_name: '',
    zone: 'Commercial',
    city: '',
    location: '',
    area: '',
    title: '',
    road_width: '',
    google_location: '',
    connectivity: '',
    advantages: '',
};

const NewLandPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(initialFormData);
    // REMOVED: [fileData, setFileData] state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        
        // Change prevData to prev
        setFormData(prev => ({ 
            ...prev, // ✅ CORRECTED: Spreads the previous state object
            [id]: type === 'number' && value !== '' ? Number(value) : value,
        }));
    };

    // --- Submission Handler (Converts to JSON/Form Data) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        if (!formData.land_parcel_name || !formData.city || !formData.title || !formData.zone || !formData.area) {
            setError("Please fill all required fields (marked with *).");
            setIsSubmitting(false);
            return;
        }

        // Now sending as JSON is cleaner since there are no files
        const dataToSend = JSON.stringify(formData); 
        
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                // Sending JSON now
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: dataToSend,
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.message || 'Failed to create land parcel.');

            alert(`Success! Land parcel ${result.land.land_parcel_name} created.`);
            navigate('/lands/all'); 

        } catch (error) {
            console.error('Creation Error:', error.message);
            setError(error.message); 
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                
                {/* Page Header omitted for brevity */}

                <form onSubmit={handleSubmit} /* REMOVED encType="multipart/form-data" */>
                    <div className="p-6 space-y-8">
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><span className="block sm:inline">Error: {error}</span></div>}
                        
                        {/* 1. BASIC INFORMATION SECTION */}
                        <div className="p-5 rounded-xl border border-teal-200 bg-teal-50/70">
                            <h3 className="text-lg font-bold text-teal-800 mb-4">Basic Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="land_parcel_name" label="Land Parcel Name *" type="text" onChange={handleInputChange} required value={formData.land_parcel_name} isSubmitting={isSubmitting} />
                                <FormInput id="zone" label="Zone *" type="select" onChange={handleInputChange} value={formData.zone} required isSubmitting={isSubmitting}>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Industrial">Industrial</option>
                                    <option value="Mixed Use">Mixed Use</option>
                                </FormInput>
                                <FormInput id="city" label="City *" type="text" onChange={handleInputChange} required value={formData.city} isSubmitting={isSubmitting} />
                                <FormInput id="location" label="Location *" type="text" onChange={handleInputChange} required value={formData.location} isSubmitting={isSubmitting} />
                                <FormInput id="area" label="Area (in Sqm) *" type="number" onChange={handleInputChange} required value={formData.area} isSubmitting={isSubmitting} />
                                <FormInput id="title" label="Title *" type="text" onChange={handleInputChange} required value={formData.title} isSubmitting={isSubmitting} />
                                <FormInput id="road_width" label="Road Width" type="text" onChange={handleInputChange} placeholder="e.g., 60 ft" value={formData.road_width} isSubmitting={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="text" onChange={handleInputChange} placeholder="Paste Maps URL or coordinates" value={formData.google_location} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                        
                        {/* 2. ADDITIONAL DETAILS SECTION */}
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4">Connectivity & Advantages</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="connectivity" label="Connectivity" type="textarea" onChange={handleInputChange} placeholder="Describe road, rail, or other links..." value={formData.connectivity} isSubmitting={isSubmitting} />
                                <FormInput id="advantages" label="Advantages" type="textarea" onChange={handleInputChange} placeholder="Key selling points or benefits..." value={formData.advantages} isSubmitting={isSubmitting} />
                            </div>
                        </div>

                        {/* REMOVED: DOCUMENT UPLOAD SECTION */}
                        
                    </div>
                    
                    {/* Action Buttons Footer omitted for brevity */}
                    <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                        <button type="button" onClick={() => navigate('/lands/all')} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="bg-green-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-green-700 disabled:bg-green-400 flex items-center">
                            {isSubmitting ? <Loader size={20} className="animate-spin mr-2" /> : 'Save Land Parcel'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default NewLandPage;