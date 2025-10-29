import React, { useState } from 'react';
import { X, Warehouse } from 'lucide-react'; 

// --- Reusable FormInput Placeholder (Assuming shared component is used) ---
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

const WarehouseInvFormModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({ 
        // 24 COMMON Attributes
        name: '', grade: '', owner_name: '', status: '', contact_no: '', alt_no: '', email: '', 
        city: '', location: '', google_location: '', saleable_area: '', carpet_area: '', 
        floor: '', terrace: '', types: '', specification: '', rent_per_sqft: '', 
        cam_per_sqft: '', agreement_period: '', lockin_period: '', no_of_cars: '',
        // 5 UNIQUE Warehouse Attributes
        flooring_size: '', side_height: '', center_height: '', canopy: '', fire_sprinkler: '',
        type_of_flooring: ''
    });

    const handleInputChange = (e) => { setFormData({ ...formData, [e.target.id]: e.target.value }); };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ type: 'warehouses', ...formData });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                
                {/* Header */}
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Warehouse size={20} className="mr-3" /> Add Warehouse Inventory</h2>
                    <button onClick={onClose} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    
                    {/* 1. Basic Information (Blue Aesthetic Section) */}
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="name" label="Name" required value={formData.name} onChange={handleInputChange} />
                            
                            <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange}>
                                <option value="">Select Grade *</option>
                                <option value="A+">Grade A+</option>
                                <option value="A">Grade A</option>
                                <option value="B">Grade B</option>
                            </FormInput>
                            
                            <FormInput id="owner_name" label="Warehouse Developer / Owner Name" required value={formData.owner_name} onChange={handleInputChange} />
                            
                            <FormInput id="status" label="Status" type="select" required value={formData.status} onChange={handleInputChange}>
                                <option value="">Select Status *</option>
                                <option value="Available">Available</option>
                                <option value="Occupied">Occupied</option>
                                <option value="Maintenance">Under Maintenance</option>
                            </FormInput>
                        </div>
                    </div>

                    {/* 2. Contact Information */}
                    <div className="p-4 rounded-xl border border-green-2od0 bg-green-50">
                        <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} />
                            <FormInput id="alt_no" label="Alternate Contact No." type="tel" value={formData.alt_no} onChange={handleInputChange} />
                            <FormInput id="email" label="Email ID" type="email" required value={formData.email} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 3. Location Details */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                        <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} />
                            <FormInput id="location" label="Location" required value={formData.location} onChange={handleInputChange} />
                            <FormInput id="google_location" label="Google Location" value={formData.google_location} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 4. Property Details (Warehouse Specific Dimensions) */}
                    <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                        <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Property & Area Details</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="saleable_area" label="Saleable Area (sqft)" type="number" required value={formData.saleable_area} onChange={handleInputChange} />
                            <FormInput id="carpet_area" label="Carpet Area (sqft)" type="number" required value={formData.carpet_area} onChange={handleInputChange} />
                            <FormInput id="floor" label="Floor" type="number" required value={formData.floor} onChange={handleInputChange} />
                            
                            {/* Unique Warehouse Fields */}
                            <FormInput id="type_of_flooring" label="Type of Flooring" value={formData.type_of_flooring} onChange={handleInputChange} />
                            <FormInput id="flooring_size" label="Flooring Size" value={formData.flooring_size} onChange={handleInputChange} />
                            <FormInput id="side_height" label="Side Height" value={formData.side_height} onChange={handleInputChange} />
                            <FormInput id="center_height" label="Centre Height" value={formData.center_height} onChange={handleInputChange} />
                            <FormInput id="canopy" label="Canopy" type="select" value={formData.canopy} onChange={handleInputChange}><option value="No">No</option><option value="Yes">Yes</option></FormInput>
                            <FormInput id="fire_sprinkler" label="Fire Sprinklers" type="select" value={formData.fire_sprinkler} onChange={handleInputChange}><option value="No">No</option><option value="Yes">Yes</option></FormInput>
                            
                            <FormInput id="terrace" label="Terrace" type="select" required value={formData.terrace} onChange={handleInputChange}>
                                <option value="">Select *</option><option value="Yes">Yes</option><option value="No">No</option>
                            </FormInput>
                            <FormInput id="types" label="Type" value={formData.types} onChange={handleInputChange} />
                            <FormInput id="specification" label="Specification" value={formData.specification} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* 5. Pricing & Agreement Details */}
                    <div className="p-4 rounded-xl border border-yellow-200 bg-yellow-50">
                        <h3 className="text-lg font-bold text-yellow-800 border-b pb-2 mb-4">Pricing & Agreement Details</h3>
                        <div className="grid grid-cols-3 gap-6">
                            <FormInput id="rent_per_sqft" label="Rent Per Sqft" type="number" value={formData.rent_per_sqft} onChange={handleInputChange} />
                            <FormInput id="cam_per_sqft" label="CAM Per Sqft" type="number" value={formData.cam_per_sqft} onChange={handleInputChange} />
                            <FormInput id="agreement_period" label="Agreement Period" type="number" required value={formData.agreement_period} onChange={handleInputChange} />
                            <FormInput id="lockin_period" label="Lock-in Period" type="number" required value={formData.lockin_period} onChange={handleInputChange} />
                            <FormInput id="no_of_cars" label="No. of Car Parks" type="number" required value={formData.no_of_cars} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* Footer Action */}
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition">
                            Save Warehouse Inventory
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WarehouseInvFormModal;