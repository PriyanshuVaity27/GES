// /src/pages/Developers/EditCoworkingDeveloperPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader, Building } from 'lucide-react'; 

// API Endpoints
const API_BASE_URL = 'http://localhost:5000/api/developers';
const ENTITY_TYPE = 'DevCompanyCoworking'; 

// --- Reusable FormInput Component ---
const FormInput = ({ id, label, type = 'text', required = false, value, onChange, readOnly, isSubmitting, children, ...props }) => {
    const isSelect = type === 'select';
    const isTextarea = type === 'textarea';
    const inputType = type === 'number' ? 'number' : type;

    return (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {isSelect ? (
                <select id={id} name={id} onChange={onChange} required={required} value={value || ''} disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition">{children}</select>
            ) : isTextarea ? (
                <textarea id={id} name={id} onChange={onChange} required={required} value={value || ''} rows="3" disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition" />
            ) : (
                <input id={id} name={id} type={inputType} onChange={onChange} required={required} value={value || ''} disabled={isSubmitting || readOnly} className={`w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition`} />
            )}
        </div>
    );
};
// --- END FormInput ---


const EditCoworkingDeveloperPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate(); 
    const outletContext = useOutletContext() || {};
    // This context prop name is different from your Corporate file, I will standardize it
    const { triggerMasterRefresh: triggerRefresh } = outletContext; 
    
    const [formData, setFormData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDeveloperData = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('userToken');
                const response = await fetch(`${API_BASE_URL}/${id}`, { 
                    headers: { 'Authorization': `Bearer ${token}` } 
                });
                if (!response.ok) throw new Error('Failed to fetch developer data or access denied.');
                const data = await response.json();
                
                if (data.company_type !== ENTITY_TYPE) {
                    throw new Error(`Invalid Developer Type: Expected ${ENTITY_TYPE}, received ${data.company_type}.`);
                }
                setFormData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDeveloperData();
    }, [id]);

    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        setFormData(prevData => ({ 
            ...prevData, 
            [id]: type === 'number' && value !== '' ? Number(value) : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);

        if (!formData.name || !formData.grade || !formData.common_contact || !formData.email_id || !formData.no_of_coworking_spaces) {
            setError("Please fill all required fields (marked with *).");
            setIsSubmitting(false);
            return;
        }

        const dataToSend = Object.keys(formData).reduce((acc, key) => {
            if (!key.startsWith('_') && key !== 'createdAt' && key !== 'updatedAt' && key !== 'isPending') {
                acc[key] = formData[key];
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
                throw new Error(result.message || 'Failed to update developer data.');
            }
            
            alert(`Success: ${result.message}`);
            
            if (triggerRefresh) triggerRefresh();
            
            navigate('/developers/coworking'); 
        } catch (error) {
            console.error('Update Error:', error.message);
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Developer Data...</div>;
    if (error) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!formData) return <div className="p-10 text-center text-gray-500">No data found.</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-white">
                    <div>
                       <button onClick={() => navigate(-1)} disabled={isSubmitting} className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors">
                           <ArrowLeft size={16} className="mr-1" /> Back to Coworking List
                       </button>
                       <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Coworking Developer</h2>
                       <p className="text-sm text-gray-500">Company: {formData.name}</p>
                       {formData.isPending && (
                            <span className="text-sm font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mt-2 inline-block">
                                Changes pending Admin review.
                            </span>
                       )}
                    </div>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-8">
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><span className="block sm:inline">Update Error: {error}</span></div>}
                        
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4">Common Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="name" label="Company Name *" type="text" onChange={handleInputChange} required value={formData.name} isSubmitting={isSubmitting} />
                                <FormInput id="grade" label="Grade *" type="select" onChange={handleInputChange} required value={formData.grade} isSubmitting={isSubmitting}>
                                    <option value="">Select Grade</option>
                                     <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                <option value="Grade C">Grade C</option>
                                <option value="Grade D">Grade D</option>
                                </FormInput>
                                <FormInput id="common_contact" label="Primary Contact Name *" type="text" onChange={handleInputChange} required value={formData.common_contact} isSubmitting={isSubmitting} />
                                <FormInput id="email_id" label="Email ID *" type="email" onChange={handleInputChange} required value={formData.email_id} isSubmitting={isSubmitting} />
                                <FormInput id="head_office_city" label="Head Office City" type="text" onChange={handleInputChange} value={formData.head_office_city} isSubmitting={isSubmitting} />
                                <FormInput id="presence_city" label="Presence City" type="text" onChange={handleInputChange} value={formData.presence_city} isSubmitting={isSubmitting} />
                                <FormInput id="website_link" label="Website Link" type="url" onChange={handleInputChange} value={formData.website_link} isSubmitting={isSubmitting} />
                                <FormInput id="linkedin" label="LinkedIn Profile" type="text" onChange={handleInputChange} value={formData.linkedin} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4">Coworking Specialization</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="no_of_coworking_spaces" label="No. of Coworking Spaces *" type="number" onChange={handleInputChange} required value={formData.no_of_coworking_spaces} isSubmitting={isSubmitting} />
                                <FormInput id="link_to_list_of_coworking_spaces" label="Link to Coworking List" type="url" onChange={handleInputChange} value={formData.link_to_list_of_coworking_spaces} isSubmitting={isSubmitting} />
                                <FormInput id="link_to_list_of_contact_list" label="Contact List Link" type="url" onChange={handleInputChange} value={formData.link_to_list_of_contact_list} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                        <button type="button" onClick={() => navigate('/developers/coworking')} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center">
                            {isSubmitting ? <Loader size={20} className="animate-spin mr-2" /> : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default EditCoworkingDeveloperPage;