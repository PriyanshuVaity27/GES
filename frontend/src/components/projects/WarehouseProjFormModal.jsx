import React, { useState, useEffect } from 'react';
import { X, Warehouse, Loader2 } from 'lucide-react';

// --- Reusable FormInput (Unchanged for brevity) ---
const FormInput = ({ id, label, type = 'text', required = false, children, value, onChange, placeholder, disabled, ...props }) => (
    <div className="space-y-1">
        <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
        {type === 'select' ? (
            <select id={id} name={id} onChange={onChange} required={required} value={value} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props}>{children}</select>
        ) : type === 'textarea' ? (
            <textarea id={id} name={id} rows="3" onChange={onChange} required={required} value={value} placeholder={placeholder} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white" {...props} />
        ) : (
            <input id={id} name={id} type={type} onChange={onChange} required={required} value={value} placeholder={placeholder} disabled={disabled} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 transition bg-white disabled:bg-gray-100" {...props} />
        )}
    </div>
);

const API_BASE_URL = 'http://localhost:5000/api/projects';

// CRITICAL FIX: The default type is set here, but the function below uses the prop value.
const WarehouseProjFormModal = ({ isOpen, onClose, onSubmitSuccess, discriminatorType = 'ProjectWarehouse' }) => {
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Initial state structure
    const initialFormData = {
        // CRITICAL FIX #1: Renamed 'type' to 'project_type' to match Mongoose schema
        project_type: discriminatorType, 
        name: '', // CRITICAL: Base schema required field (synced from warehouse_name)
        
        // Base Project fields
        grade: '', 
        developer_owner: '', 
        status: '',
        contact_no: '',
        alternate_no: '',
        email: '',
        city: '',
        location: '',
        google_location: '',
        landmarks: '',
        rent_per_sqft: 0,
        cam_per_sqft: 0,
        amenities: '',
        remark: '',
        
        // UI/Discriminator specific fields
        warehouse_name: '', // UI field for the project name (maps to 'name')
        no_of_warehouses: 0,
        warehouse_size_sqft: 0, 
        // Assumed mapping fields (included for comprehensive state)
        no_of_floors: 0, 
        floor_plate_size: 0,
    };
    
    const [formData, setFormData] = useState(initialFormData);

    // Reset state on close
    useEffect(() => {
        if (!isOpen) {
            // Re-initialize state to the clean initial form data
            setFormData(initialFormData); 
            setError(null);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleInputChange = (e) => { 
        const { id, value, type } = e.target;
        setError(null);

        const val = type === 'number' ? Number(value) : value;

        setFormData((prevData) => {
            let newData = { ...prevData, [id]: val };

            // CRITICAL FIX: Sync UI field 'warehouse_name' to the required base schema field 'name'
            if (id === 'warehouse_name') {
                newData.name = val; 
            }
            
            // Mappings for assumed base schema fields
            if (id === 'warehouse_size_sqft') {
                 newData.floor_plate_size = val; 
            } 
            if (id === 'no_of_warehouses') {
                 newData.no_of_floors = val; 
            }

            // CRITICAL FIX: Ensure status selector sets empty string when option is unselected
            if (id === 'status' && value === '') {
                 newData.status = '';
            }

            return newData;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // Final client-side check for the required 'name' field
        if (!formData.name.trim()) {
            setError('Project Name is required.');
            setIsSubmitting(false);
            return;
        }
        
        // Validation for other required fields (simplified for clarity)
        const requiredFields = ['grade', 'developer_owner', 'status', 'contact_no', 'email', 'city', 'location', 'rent_per_sqft', 'cam_per_sqft'];
        // Ensure status is NOT an empty string
        if (!requiredFields.every(field => formData[field] !== '' && formData[field] !== null && formData[field] !== 0)) {
            setError('Please fill out all required fields.');
            setIsSubmitting(false);
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            
            // No need for finalPayload variable since formData already contains the correct key: project_type
            
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData) // Send formData which now has project_type
            });

            const result = await response.json();
            
            if (!response.ok) {
                const validationMessage = result.errors ? 
                    Object.values(result.errors).map(err => err.message).join('; ') : 
                    result.message;

                throw new Error(validationMessage || 'Failed to create project.');
            }
            
            alert(`Warehouse Project '${result.project.name}' created successfully!`); 
            onSubmitSuccess(result.project); 
            onClose(); 

        } catch (err) {
            console.error("Submission Error:", err);
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="bg-indigo-600 p-4 rounded-t-xl text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center"><Warehouse size={20} className="mr-3" /> Add Warehouse Project</h2>
                    <button onClick={onClose} disabled={isSubmitting} className="text-white hover:text-red-300 transition" aria-label="Close Form"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 space-y-6 overflow-y-auto">
                        
                        {/* Basic Information */}
                        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                            <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                
                                <FormInput id="warehouse_name" label="Warehouse Name" required value={formData.warehouse_name} onChange={handleInputChange} disabled={isSubmitting} />
                                
                                <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Grade *</option>
                                    <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                   <option value="Grade C">Grade C</option>

                                    <option value="Grade D">Grade D</option>
                                </FormInput>
                                
                                <FormInput id="developer_owner" label="Developer / Owner" required value={formData.developer_owner} onChange={handleInputChange} disabled={isSubmitting} />
                                
                                <FormInput id="status" label="Status" type="select" required value={formData.status} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Status *</option>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Under Construction">Under Construction</option>
                                </FormInput>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                            <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="email" label="Email" type="email" required value={formData.email} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>

                        {/* Location Details */}
                        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="location" label="Location" required value={formData.location} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="url" value={formData.google_location} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="landmarks" label="Landmarks" value={formData.landmarks} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>

                        {/* Warehouse Details */}
                        <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Warehouse Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <FormInput id="no_of_warehouses" label="No. of Warehouses" type="number" value={formData.no_of_warehouses} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="warehouse_size_sqft" label="Warehouse Size (sqft)" type="text" value={formData.warehouse_size_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="rent_per_sqft" label="Rent (per Sq.ft)" type="number" required value={formData.rent_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="cam_per_sqft" label="CAM (per Sq.ft)" type="number" required value={formData.cam_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <FormInput id="amenities" label="Amenities" type="textarea" value={formData.amenities} onChange={handleInputChange} placeholder="e.g., Fire Compliance, 40ft Clear Height" disabled={isSubmitting} />
                                <FormInput id="remark" label="Remark" type="textarea" value={formData.remark} onChange={handleInputChange} placeholder="Any general project remarks." disabled={isSubmitting} />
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
                            {isSubmitting ? <Loader2 size={20} className="animate-spin mr-2" /> : 'Save Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WarehouseProjFormModal;