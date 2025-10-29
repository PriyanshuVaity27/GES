import React, { useState } from 'react';
import { X, Briefcase } from 'lucide-react'; 

// --- Reusable FormInput Placeholder (Assume shared component is imported/defined) ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, ...props }) => (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      {type === 'select' ? (
        <select id={id} onChange={onChange} required={required} value={value} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props}>{children}</select>
      ) : (
        <input id={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
      )}
    </div>
);

const CorporateDevFormModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({ 
        type: 'corporate', 
        name: '', grade: '', common_contact: '', email_id: '', website_link: '', 
        linkedin: '', head_office_city: '', presence_city: '', 
        no_of_buildings: '', link_to_list_of_buildings: '', link_to_list_of_contact_list: ''
    });

    const handleInputChange = (e) => { setFormData({ ...formData, [e.target.id]: e.target.value }); };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                
                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Briefcase size={20} className="mr-3" /> Add Corporate Developer</h2>
                    <button onClick={onClose} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    
                    {/* 1. Common Information */}
                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                        <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Common Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="name" label="Company Name" required value={formData.name} onChange={handleInputChange} />
                            <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange}>
                                <option value="">Select Grade *</option><option>A Grade</option><option>B Grade</option>
                            </FormInput>
                            <FormInput id="common_contact" label="Primary Contact Name" required value={formData.common_contact} onChange={handleInputChange} />
                            <FormInput id="email_id" label="Email ID" type="email" required value={formData.email_id} onChange={handleInputChange} />
                            <FormInput id="website_link" label="Website Link" value={formData.website_link} onChange={handleInputChange} />
                            <FormInput id="linkedin" label="LinkedIn Profile" value={formData.linkedin} onChange={handleInputChange} />
                            <FormInput id="head_office_city" label="Head Office City" value={formData.head_office_city} onChange={handleInputChange} />
                            <FormInput id="presence_city" label="Presence City" value={formData.presence_city} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 2. Specialized Tracking Fields */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Corporate Specialization</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="no_of_buildings" label="No. of Buildings" type="number" required value={formData.no_of_buildings} onChange={handleInputChange} />
                            <FormInput id="link_to_list_of_buildings" label="Link to Building List" value={formData.link_to_list_of_buildings} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* Footer Action */}
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition">
                            Save Corporate Developer
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CorporateDevFormModal;