import React, { useState } from 'react';
import { X, Building, Loader2 } from 'lucide-react'; 

// --- Reusable FormInput (copied from your Corporate modal) ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, disabled, ...props }) => (
    <div className="space-y-1">
        <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
        {type === 'select' ? (
            <select id={id} name={id} onChange={onChange} required={required} value={value} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props}>
                {children}
            </select>
        ) : (
            <input id={id} name={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props} />
        )}
    </div>
);

const API_BASE_URL = 'http://localhost:5000/api/developers';

const CoworkingDevFormModal = ({ isOpen, onClose, onSubmitSuccess }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({ 
        company_type: 'DevCompanyCoworking', // Discriminator
        name: '', 
        grade: '', 
        common_contact: '', 
        email_id: '', 
        website_link: '', 
        linkedin: '', 
        head_office_city: '', 
        presence_city: '', 
        no_of_coworking_spaces: '', 
        link_to_list_of_coworking_spaces: '', 
        link_to_list_of_contact_list: ''
    });

    if (!isOpen) return null;

    const handleInputChange = (e) => { 
        const { id, value, type } = e.target;
        setFormData((prevData) => ({ 
            ...prevData, 
            [id]: type === 'number' ? Number(value) : value 
        })); 
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const requiredFields = ['name', 'grade', 'common_contact', 'email_id', 'no_of_coworking_spaces'];
        const isValid = requiredFields.every(field => formData[field] !== '' && formData[field] !== null && formData[field] !== undefined);
        
        if (!isValid) {
             setError('Please fill out all required fields.');
             setIsSubmitting(false);
             return;
        }

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                const errorMessage = result.errors ? 
                    Object.values(result.errors).map(err => err.message).join('; ') : 
                    (result.message || 'Failed to create developer.');
                throw new Error(errorMessage);
            }
            
            alert('Successfully created new coworking developer!');
            onSubmitSuccess(); 
            onClose(); 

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
                <div className=" bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Building size={20} className="mr-3" /> Add Coworking Developer</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 space-y-6 overflow-y-auto">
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
                                <FormInput id="common_contact" label="Primary Contact Name" required value={formData.common_contact} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="email_id" label="Email ID" type="email" required value={formData.email_id} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="website_link" label="Website Link" type="url" value={formData.website_link} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="linkedin" label="LinkedIn Profile" type="url" value={formData.linkedin} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="head_office_city" label="Head Office City" value={formData.head_office_city} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="presence_city" label="Presence City" value={formData.presence_city} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Coworking Specialization</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="no_of_coworking_spaces" label="No. of Coworking Spaces" type="number" required value={formData.no_of_coworking_spaces} onChange={handleInputChange} disabled={isSubmitting} min="0" />
                                <FormInput id="link_to_list_of_coworking_spaces" label="Link to Coworking List" type="url" value={formData.link_to_list_of_coworking_spaces} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="link_to_list_of_contact_list" label="Contact List Link" type="url" value={formData.link_to_list_of_contact_list} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end items-center p-6 border-t border-gray-200 bg-white rounded-b-xl">
                        <button type="button" onClick={onClose} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2 px-5 rounded-lg shadow-sm hover:bg-gray-100 transition mr-3">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 flex items-center">
                            {isSubmitting ? <Loader2 size={20} className="animate-spin mr-2" /> : 'Save Coworking Developer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CoworkingDevFormModal;