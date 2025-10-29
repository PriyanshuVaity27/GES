import React, { useState } from 'react';
import { X, User, Mail } from 'lucide-react'; 

// --- Reusable FormInput Placeholder (Assume shared component is used) ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, ...props }) => (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      {type === 'select' ? (
        <select id={id} onChange={onChange} required={required} value={value} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props}>{children}</select>
      ) : type === 'textarea' ? (
        <textarea id={id} rows="3" onChange={onChange} required={required} value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
      ) : (
        <input id={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
      )}
    </div>
);

const BrokerContactFormModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({ 
        // Contact Attributes
        first_name: '', last_name: '', designation: '', department: '', 
        contact_no: '', alternate_no: '', email: '', linkedin: '',
        // Broker Specific Attributes
        broker_name: '', type: '', location_covered: '', remark: '',
        city: '', location: ''
    });

    const handleInputChange = (e) => { setFormData({ ...formData, [e.target.id]: e.target.value }); };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ type: 'broker', ...formData });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                
                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><User size={20} className="mr-3" /> Add Broker Contact</h2>
                    <button onClick={onClose} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    
                    {/* 1. Contact Information (Blue Aesthetic Section) */}
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="first_name" label="First Name" required value={formData.first_name} onChange={handleInputChange} />
                            <FormInput id="last_name" label="Last Name" required value={formData.last_name} onChange={handleInputChange} />
                            <FormInput id="designation" label="Designation" value={formData.designation} onChange={handleInputChange} />
                            <FormInput id="department" label="Department" value={formData.department} onChange={handleInputChange} />
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} />
                            <FormInput id="email" label="Email ID" type="email" required value={formData.email} onChange={handleInputChange} />
                            <FormInput id="linkedin" label="LinkedIn Link" value={formData.linkedin} onChange={handleInputChange} placeholder="URL" />
                        </div>
                    </div>

                    {/* 2. Basic Information (Green Aesthetic Section) */}
                    <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="broker_name" label="Broker Name" required value={formData.broker_name} onChange={handleInputChange} />
                            <FormInput id="type" label="Type" type="select" required value={formData.type} onChange={handleInputChange}>
                                <option value="">Select Type *</option>
                                <option value="Corporate">Corporate Office</option>
                                <option value="Retail">Retail</option>
                                <option value="Warehouse">Warehouse</option>
                                <option value="Land">Land</option>
                            </FormInput>
                        </div>
                    </div>
                    
                    {/* 3. Location Details & Remarks (Indigo Aesthetic Section) */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details & Remarks</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="city" label="City" value={formData.city} onChange={handleInputChange} />
                            <FormInput id="location" label="Location" value={formData.location} onChange={handleInputChange} />
                            <FormInput id="location_covered" label="Location Covered" value={formData.location_covered} onChange={handleInputChange} placeholder="E.g., Central Delhi, Pune Industrial Belt" />
                            
                            <div className="md:col-span-2">
                                <FormInput id="remark" label="Remark" type="textarea" value={formData.remark} onChange={handleInputChange} placeholder="Any specific notes on this broker or their expertise." />
                            </div>
                        </div>
                    </div>

                    {/* Footer Action Placeholder */}
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition">
                            Save Broker Contact
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BrokerContactFormModal;