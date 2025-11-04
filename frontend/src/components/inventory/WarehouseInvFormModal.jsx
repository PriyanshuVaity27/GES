import React, { useState, useEffect } from 'react';
import { X, Warehouse, Loader2 } from 'lucide-react'; 

// --- Reusable FormInput ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, disabled, ...props }) => (
    <div className="space-y-1">
        <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
        {type === 'select' ? (
            <select id={id} name={id} onChange={onChange} required={required} value={value} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props}>{children}</select>
        ) : (
            <input id={id} name={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props} />
        )}
    </div>
);

const API_BASE_URL = 'http://localhost:5000/api/inventory';

const WarehouseInvFormModal = ({ isOpen, onClose, onSubmitSuccess, discriminatorType }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const getInitialState = () => ({ 
        inventory_type: discriminatorType || 'InventoryWarehouse',
        name: '', grade: '', owner_name: '', status: 'Available', contact_no: '', alt_no: '', email: '', 
        city: '', location: '', google_location: '', saleable_area: '', carpet_area: '', 
        floor: '', terrace: '', types: '', specification: '', rent_per_sqft: '', 
        cam_per_sqft: '', agreement_period: '', lockin_period: '', no_of_cars: '',
        flooring_size: '', side_height: '', center_height: '', canopy: '', fire_sprinkler: '',
        type_of_flooring: ''
    });

    const [formData, setFormData] = useState(getInitialState());

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialState());
            setError(null);
        }
    }, [isOpen, discriminatorType]);

    if (!isOpen) return null;

    const handleInputChange = (e) => { 
        const { id, value, type } = e.target;
        let finalValue = value;

        if (id === 'canopy' || id === 'fire_sprinkler' || id === 'terrace') {
            finalValue = value; // Keep as string "Yes" or "No" for simple select
        } else if (type === 'number') {
            finalValue = value !== '' ? Number(value) : '';
        }
        
        setFormData({ ...formData, [id]: finalValue }); 
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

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
                throw new Error(result.message || 'Failed to create inventory item.');
            }
            
            alert('Successfully created new warehouse inventory!');
            onSubmitSuccess(); 
            onClose(); 
        } catch (err) {
            console.error("Submission Error:", err);
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex-shrink-0 bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Warehouse size={20} className="mr-3" /> Add Warehouse Inventory</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 space-y-6 overflow-y-auto">
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                <strong className="font-bold">Error: </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                            <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="name" label="Name" required value={formData.name} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Grade *</option>
                                    <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                    <option value="Grade C">Grade C</option>
                                    <option value="Grade D">Grade D</option>
                                </FormInput>
                                <FormInput id="owner_name" label="Warehouse Developer / Owner Name" required value={formData.owner_name} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="status" label="Status" type="select" required value={formData.status} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Status *</option>
                                    <option value="Available">Available</option>
                                    <option value="Occupied">Occupied</option>
                                    <option value="Maintenance">Under Maintenance</option>
                                </FormInput>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                            <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="alt_no" label="Alternate Contact No." type="tel" value={formData.alt_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="email" label="Email ID" type="email" required value={formData.email} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="location" label="Location" required value={formData.location} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="url" value={formData.google_location} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Property & Area Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="saleable_area" label="Saleable Area (sqft)" type="number" required value={formData.saleable_area} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="carpet_area" label="Carpet Area (sqft)" type="number" required value={formData.carpet_area} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="floor" label="Floor" type="text" required value={formData.floor} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="type_of_flooring" label="Type of Flooring" value={formData.type_of_flooring} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="flooring_size" label="Flooring Load/Size" value={formData.flooring_size} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="side_height" label="Side Height" value={formData.side_height} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="center_height" label="Centre Height" value={formData.center_height} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="canopy" label="Canopy" type="select" value={formData.canopy} onChange={handleInputChange} disabled={isSubmitting}><option value="">Select</option><option value="No">No</option><option value="Yes">Yes</option></FormInput>
                                <FormInput id="fire_sprinkler" label="Fire Sprinklers" type="select" value={formData.fire_sprinkler} onChange={handleInputChange} disabled={isSubmitting}><option value="">Select</option><option value="No">No</option><option value="Yes">Yes</option></FormInput>
                                <FormInput id="terrace" label="Terrace" type="select" required value={formData.terrace} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select *</option><option value="Yes">Yes</option><option value="No">No</option>
                                </FormInput>
                                <FormInput id="types" label="Type" value={formData.types} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="specification" label="Specification" value={formData.specification} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-yellow-200 bg-yellow-50">
                            <h3 className="text-lg font-bold text-yellow-800 border-b pb-2 mb-4">Pricing & Agreement Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="rent_per_sqft" label="Rent Per Sqft" type="number" value={formData.rent_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="cam_per_sqft" label="CAM Per Sqft" type="number" value={formData.cam_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="agreement_period" label="Agreement Period" type="number" required value={formData.agreement_period} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="lockin_period" label="Lock-in Period" type="number" required value={formData.lockin_period} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="no_of_cars" label="No. of Car Parks" type="number" required value={formData.no_of_cars} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex justify-end items-center p-6 border-t border-gray-200 bg-white rounded-b-xl">
                        <button type="button" onClick={onClose} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2 px-5 rounded-lg shadow-sm hover:bg-gray-100 transition mr-3">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 flex items-center">
                            {isSubmitting ? <Loader2 size={20} className="animate-spin mr-2" /> : 'Save Warehouse Inventory'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WarehouseInvFormModal;