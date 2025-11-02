// /src/pages/Lands/EditLandPage.jsx (CLEANED - Files Removed)

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader, MapPin } from 'lucide-react'; 
import FormInput from '../../components/FormInput'; 

const API_BASE_URL = 'http://localhost:5000/api/land';

// REMOVED: getFilename and getFilePath helpers

const EditLandPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null); 
    // REMOVED: [fileUpdates, setFileUpdates] state
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // --- Fetch Land Data ---
    useEffect(() => {
        const fetchLandData = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('userToken');
                const response = await fetch(`${API_BASE_URL}/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (!response.ok) throw new Error('Failed to fetch land data or access denied.');
                const data = await response.json();
                
                // Keep only text fields
                setFormData({
                    land_parcel_name: data.land_parcel_name || '',
                    zone: data.zone || 'Commercial',
                    city: data.city || '',
                    location: data.location || '',
                    area: data.area || '',
                    title: data.title || '',
                    road_width: data.road_width || '',
                    google_location: data.google_location || '',
                    connectivity: data.connectivity || '',
                    advantages: data.advantages || '',
                    createdBy: data.createdBy,
                    ownerBossId: data.ownerBossId,
                    isPending: data.isPending,
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLandData();
    }, [id]);

    // --- Handlers ---
    const handleTextChange = (e) => {
        const { id, value, type } = e.target;
        setFormData(prevData => ({ 
            ...prevData, 
            [id]: type === 'number' && value !== '' ? Number(value) : value
        }));
    };

    // REMOVED: handleFileChange function

    // --- Submission Handler (PUT with JSON) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);

        if (!formData.land_parcel_name || !formData.city || !formData.title || !formData.area) {
            setError("Please fill all required fields (marked with *).");
            setIsSubmitting(false);
            return;
        }

        // Filter out metadata fields before sending as JSON
        const dataToSend = Object.keys(formData).reduce((acc, key) => {
            if (key !== 'createdBy' && key !== 'ownerBossId' && key !== 'isPending') {
                 acc[key] = formData[key];
            }
            return acc;
        }, {});


        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT',
                // Sending JSON now
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();
            if (!response.ok && response.status !== 202) throw new Error(result.message || 'Failed to update land parcel.');

            alert(`Success: ${result.message}`);
            navigate('/lands/all'); 

        } catch (error) {
            console.error('Update Error:', error.message);
            setError(error.message); 
        } finally {
            setIsSubmitting(false);
        }
    };


    if (isLoading) return <div className="p-10 text-center text-teal-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Land Data...</div>;
    if (error && !formData) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!formData) return null; 

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                
                {/* Header omitted for brevity */}

                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-8">
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><span className="block sm:inline">Error: {error}</span></div>}
                        
                        {/* 1. BASIC INFORMATION SECTION */}
                        <div className="p-5 rounded-xl border border-teal-200 bg-teal-50/70">
                            <h3 className="text-lg font-bold text-teal-800 mb-4">Basic Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="land_parcel_name" label="Land Parcel Name *" type="text" onChange={handleTextChange} required value={formData.land_parcel_name} isSubmitting={isSubmitting} />
                                <FormInput id="zone" label="Zone *" type="select" onChange={handleTextChange} value={formData.zone} required isSubmitting={isSubmitting}>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Industrial">Industrial</option>
                                    <option value="Mixed Use">Mixed Use</option>
                                </FormInput>
                                <FormInput id="city" label="City *" type="text" onChange={handleTextChange} required value={formData.city} isSubmitting={isSubmitting} />
                                <FormInput id="location" label="Location *" type="text" onChange={handleTextChange} required value={formData.location} isSubmitting={isSubmitting} />
                                <FormInput id="area" label="Area (in Sqm) *" type="number" onChange={handleTextChange} required value={formData.area} isSubmitting={isSubmitting} />
                                <FormInput id="title" label="Title *" type="text" onChange={handleTextChange} required value={formData.title} isSubmitting={isSubmitting} />
                                <FormInput id="road_width" label="Road Width" type="text" onChange={handleTextChange} placeholder="e.g., 60 ft" value={formData.road_width} isSubmitting={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="text" onChange={handleTextChange} placeholder="Paste Maps URL or coordinates" value={formData.google_location} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                        
                        {/* 2. ADDITIONAL DETAILS SECTION */}
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4">Connectivity & Advantages</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="connectivity" label="Connectivity" type="textarea" onChange={handleTextChange} placeholder="Describe road, rail, or other links..." value={formData.connectivity} isSubmitting={isSubmitting} />
                                <FormInput id="advantages" label="Advantages" type="textarea" onChange={handleTextChange} placeholder="Key selling points or benefits..." value={formData.advantages} isSubmitting={isSubmitting} />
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
                            {isSubmitting ? <Loader size={20} className="animate-spin mr-2" /> : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default EditLandPage;