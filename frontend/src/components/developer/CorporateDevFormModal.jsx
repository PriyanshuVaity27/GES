import React, { useState, useEffect } from 'react'; // <-- FIXED IMPORT
import { X, Briefcase, Loader2 } from 'lucide-react'; 

// --- Reusable FormInput Placeholder (Assumed to be in scope) ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, disabled, ...props }) => (
    <div className="space-y-1">
        <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
        {type === 'select' ? (
            <select 
                id={id} 
                name={id} 
                onChange={onChange} 
                required={required} 
                value={value} 
                disabled={disabled} 
                className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" 
                {...props}
            >
                {children}
            </select>
        ) : (
            <input 
                id={id} 
                name={id} 
                type={type} 
                onChange={onChange} 
                required={required} 
                value={value} 
                placeholder={placeholder} 
                disabled={disabled} 
                className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" 
                {...props} 
            />
        )}
    </div>
);

const API_BASE_URL = 'http://localhost:5000/api/developers';

// --- UPDATED to accept onSubmitSuccess prop from Master Page ---
const CorporateDevFormModal = ({ isOpen, onClose, onSubmitSuccess }) => {
    // Hooks are now available due to the fixed import:
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // CRITICAL FIX: Use backend discriminator 'Corporate'
    const [formData, setFormData] = useState({ 
        developer_type: 'Corporate', // CRITICAL: Matches Mongoose Discriminator Key
        name: '', 
        grade: '', 
        common_contact: '', 
        email_id: '', 
        website_link: '', 
        linkedin_link: '', // CRITICAL FIX: Mongoose field is linkedin_link
        head_office_city: '', 
        presence_cities: [], // CRITICAL FIX: Use array for presence_cities
        no_of_buildings: 0, // Should be number
        link_to_building_list: '', // CRITICAL FIX: Mongoose field is link_to_building_list
        link_to_contact_list: '' // CRITICAL FIX: Mongoose field is link_to_contact_list
    });

    // Reset form data on modal close
    useEffect(() => { // useEffect is now available
        if (!isOpen) {
            setFormData(prev => ({ 
                ...prev,
                name: '', grade: '', common_contact: '', email_id: '', 
                website_link: '', linkedin_link: '', head_office_city: '', 
                presence_cities: [], no_of_buildings: 0, link_to_building_list: '', 
                link_to_contact_list: '' 
            }));
            setError(null);
        }
    }, [isOpen]);


    if (!isOpen) return null;

    const handleInputChange = (e) => { 
        const { id, value, type } = e.target;
        setError(null);

        if (id === 'presence_city') {
            // Handle Presence City input (as comma-separated string)
            const cities = value.split(',').map(c => c.trim()).filter(c => c !== '');
            setFormData((prevData) => ({ 
                ...prevData, 
                presence_cities: cities,
            }));
        } else {
            // Fix for number type: ensure 'no_of_buildings' is stored as a number
            setFormData((prevData) => ({ 
                ...prevData, 
                [id]: type === 'number' ? Number(value) : value 
            })); 
        }
    };
    
    // Helper to get raw presence city string for display/editing
    const getPresenceCityString = () => Array.isArray(formData.presence_cities) ? formData.presence_cities.join(', ') : '';


    // --- API Call Logic ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const dataToSend = {
            ...formData,
        };

        try {
            const token = localStorage.getItem('userToken');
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
                // Ensure error message is clear, using 'result.errors' if available from backend
                const errorMessage = result.errors ? 
                    Object.values(result.errors).map(err => err.message).join('; ') : 
                    (result.message || 'Failed to create developer.');
                throw new Error(errorMessage);
            }
            
            alert('Successfully created new corporate developer!');
            onSubmitSuccess(); // This triggers refresh in the master page
            onClose(); // Close the modal

        } catch (err) {
            console.error("Submission Error:", err);
            setError(err.message || 'An unknown error occurred during submission.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                
                {/* Header (Unchanged) */}
                <div className=" bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Briefcase size={20} className="mr-3" /> Add Corporate Developer</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                {/* --- FORM HANDLES FLEX LAYOUT AND OVERFLOW --- */}
                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    
                    {/* --- 1. SCROLLABLE CONTENT WRAPPER --- */}
                    <div className="p-6 space-y-6 overflow-y-auto">
                        
                        {/* Error Display */}
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                        
                        {/* 1. Common Information */}
                        <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                            <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Common Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="name" label="Company Name" required value={formData.name} onChange={handleInputChange} disabled={isSubmitting} />
                                
                                <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Grade *</option>
                                        <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                <option value="Grade C">Grade C</option>
                                <option value="Grade D">Grade D</option>
                                </FormInput>
                                
                                <FormInput id="common_contact" label="Primary Contact No." type="tel" required value={formData.common_contact} onChange={handleInputChange} disabled={isSubmitting} />
                                
                                <FormInput id="email_id" label="Email ID" type="email" required value={formData.email_id} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="website_link" label="Website Link" type="url" required value={formData.website_link} onChange={handleInputChange} disabled={isSubmitting} placeholder="e.g., https://company.com" />
                                <FormInput id="linkedin_link" label="LinkedIn Profile" type="url" value={formData.linkedin_link} onChange={handleInputChange} disabled={isSubmitting} placeholder="e.g., https://linkedin.com/company/..." />
                                <FormInput id="head_office_city" label="Head Office City" required value={formData.head_office_city} onChange={handleInputChange} disabled={isSubmitting} />
                                
                                <FormInput 
                                    id="presence_city" 
                                    label="Presence Cities (Comma Separated)" 
                                    value={getPresenceCityString()} // Use helper for display value
                                    onChange={handleInputChange} 
                                    disabled={isSubmitting} 
                                    placeholder="e.g., Mumbai, Delhi, Bangalore"
                                />
                            </div>
                        </div>

                        {/* 2. Specialized Tracking Fields */}
                        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Corporate Specialization</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="no_of_buildings" label="No. of Buildings" type="number" required value={formData.no_of_buildings} onChange={handleInputChange} disabled={isSubmitting} min="0" />
                                <FormInput id="link_to_building_list" label="Link to Building List" type="url" value={formData.link_to_building_list} onChange={handleInputChange} disabled={isSubmitting} placeholder="URL to a document/page" />
                                
                                <FormInput id="link_to_contact_list" label="Contact List Link (Common)" type="url" value={formData.link_to_contact_list} onChange={handleInputChange} disabled={isSubmitting} placeholder="URL to a document/CRM" />
                            </div>
                        </div>
                    </div> 

                    {/* --- 2. STICKY FOOTER --- */}
                    <div className="flex justify-end items-center p-6 border-t border-gray-200 bg-white rounded-b-xl">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            disabled={isSubmitting} 
                            className="bg-white text-gray-700 border border-gray-300 font-semibold py-2 px-5 rounded-lg shadow-sm hover:bg-gray-100 transition mr-3"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={isSubmitting} 
                            className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 flex items-center"
                        >
                            {isSubmitting ? <Loader2 size={20} className="animate-spin mr-2" /> : 'Save Corporate Developer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CorporateDevFormModal;