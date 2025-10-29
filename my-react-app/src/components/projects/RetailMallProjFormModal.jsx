import React, { useState } from 'react';
import { X, ShoppingBag, DollarSign } from 'lucide-react'; 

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

const RetailMallProjFormModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({ 
        // Project Specific Attributes
        mall_name: '', grade: '', developer_owner: '', status: '', 
        contact_no: '', alternate_no: '', email: '', city: '', location: '', google_location: '',
        total_area: '', efficiency: '', floor_plate_area: '', 
        rent_per_sqft: '', cam_per_sqft: '', amenities: '', remark: '', landmarks: ''
    });

    const handleInputChange = (e) => { setFormData({ ...formData, [e.target.id]: e.target.value }); };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ type: 'retail-mall', ...formData });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                
                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><ShoppingBag size={20} className="mr-3" /> Add Retail / Mall Project</h2>
                    <button onClick={onClose} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    
                    {/* 1. Basic Information (Blue Aesthetic Section) */}
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-3 gap-6">
                            
                            <FormInput id="mall_name" label="Retail / Mall Name" required value={formData.mall_name} onChange={handleInputChange} />
                            
                            <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange}>
                                <option value="">Select Grade *</option>
                                <option value="A+">Grade A+</option>
                                <option value="A">Grade A</option>
                                <option value="B">Grade B</option>
                            </FormInput>
                            
                            <FormInput id="developer_owner" label="Developer / Owner" required value={formData.developer_owner} onChange={handleInputChange} />
                            
                            <FormInput id="status" label="Status" type="select" required value={formData.status} onChange={handleInputChange}>
                                <option value="">Select Status *</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="Construction">Under Construction</option>
                            </FormInput>
                        </div>
                    </div>

                    {/* 2. Contact Information */}
                    <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} />
                            <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} />
                            <FormInput id="email" label="Email" type="email" required value={formData.email} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 3. Location Details */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} />
                            <FormInput id="location" label="Location" required value={formData.location} onChange={handleInputChange} />
                            <FormInput id="google_location" label="Google Location" value={formData.google_location} onChange={handleInputChange} />
                            <FormInput id="landmarks" label="Landmarks" value={formData.landmarks} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 4. Retail/Mall Details (Project Specific) */}
                    <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                        <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Retail / Mall Details</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="total_area" label="Total Area (sqft)" type="number" required value={formData.total_area} onChange={handleInputChange} />
                            <FormInput id="efficiency" label="Efficiency (%)" type="number" value={formData.efficiency} onChange={handleInputChange} placeholder="e.g., 85" />
                            <FormInput id="floor_plate_area" label="Floor Plate Area (sqft)" type="number" value={formData.floor_plate_area} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 5. Pricing & Additional Info */}
                    <div className="p-4 rounded-xl border border-yellow-200 bg-yellow-50">
                        <h3 className="text-lg font-bold text-yellow-800 border-b pb-2 mb-4">Pricing & Additional Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <FormInput id="rent_per_sqft" label="Rent (per Sq.ft)" type="number" required value={formData.rent_per_sqft} onChange={handleInputChange} />
                            <FormInput id="cam_per_sqft" label="CAM (per Sq.ft)" type="number" required value={formData.cam_per_sqft} onChange={handleInputChange} />
                        </div>
                        
                        <div className="grid grid-cols-1 gap-6 pt-4">
                            <FormInput id="amenities" label="Amenities" type="textarea" value={formData.amenities} onChange={handleInputChange} placeholder="List amenities separated by commas (e.g., Central AC, Security, Food Court)" />
                            <FormInput id="remark" label="Remark" type="textarea" value={formData.remark} onChange={handleInputChange} placeholder="Any general project remarks." />
                        </div>
                    </div>

                    {/* Footer Action */}
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition">
                            Save Retail/Mall Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RetailMallProjFormModal;