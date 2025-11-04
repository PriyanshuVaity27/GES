import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader, Factory, MapPin, DollarSign } from 'lucide-react'; 

// API Endpoints
const API_BASE_URL = 'http://localhost:5000/api/inventory';
const ENTITY_TYPE = 'InventoryWarehouse'; 

// Safely format value from API to local state
const safeValue = (value) => (value === undefined || value === null) ? '' : value;

// --- Reusable FormInput Component ---
const FormInput = ({ id, label, type = 'text', required = false, value, onChange, readOnly, isSubmitting, children, ...props }) => {
    const isSelect = type === 'select';
    const isTextarea = type === 'textarea';
    const inputType = type ==='number' ? 'number' : type;

    // Handle boolean values for select
    let selectValue = value;
    if (isSelect) {
        if (value === true) selectValue = "Yes";
        else if (value === false) selectValue = "No";
        else selectValue = safeValue(value);
    }

    return (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {isSelect ? (
                <select id={id} name={id} onChange={onChange} required={required} value={selectValue} disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition" {...props}>{children}</select>
            ) : isTextarea ? (
                <textarea id={id} name={id} onChange={onChange} required={required} value={safeValue(value)} rows="3" disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition" {...props} />
            ) : (
                <input id={id} name={id} type={inputType} onChange={onChange} required={required} value={safeValue(value)} disabled={isSubmitting || readOnly} className={`w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition`} {...props} />
            )}
        </div>
    );
};
// --- END FormInput ---


const EditWarehouseInventoryPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate(); 
    const outletContext = useOutletContext() || {};
    const { triggerMasterRefresh: triggerRefresh } = outletContext; 
    
    const [formData, setFormData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchInventoryData = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('userToken');
                const response = await fetch(`${API_BASE_URL}/${id}`, { 
                    headers: { 'Authorization': `Bearer ${token}` } 
                });
                if (!response.ok) throw new Error('Failed to fetch inventory data or access denied.');
                const data = await response.json();
                
                if (data.inventory_type !== ENTITY_TYPE) {
                    throw new Error(`Invalid Inventory Type: Expected ${ENTITY_TYPE}, received ${data.inventory_type}.`);
                }
                setFormData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInventoryData();
    }, [id]);

    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        let finalValue = value;

        if (id === 'canopy' || id === 'fire_sprinkler' || id === 'terrace') {
            finalValue = value === 'Yes' ? true : value === 'No' ? false : '';
        } else if (type === 'number') {
            finalValue = value !== '' ? Number(value) : '';
        }
        
        setFormData(prevData => ({ 
            ...prevData, 
            [id]: finalValue
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);

        // Validation
        if (!formData.name || !formData.grade || !formData.owner_name || !formData.status || !formData.city || !formData.saleable_area || !formData.carpet_area || !formData.floor || !formData.agreement_period || !formData.lockin_period) {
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
                throw new Error(result.message || 'Failed to update inventory item.');
            }
            
            alert(`Success: ${result.message}`);
            if (triggerRefresh) triggerRefresh();
            navigate('/inventory/warehouses'); 
        } catch (error) {
            console.error('Update Error:', error.message);
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Inventory Data...</div>;
    if (error) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!formData) return <div className="p-10 text-center text-gray-500">No data found.</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-white">
                    <div>
                       <button onClick={() => navigate(-1)} disabled={isSubmitting} className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors">
                           <ArrowLeft size={16} className="mr-1" /> Back to Warehouse Inventory
                       </button>
                       <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Warehouse Inventory</h2>
                       <p className="text-sm text-gray-500">Item: {formData.name}</p>
                       {formData.isPending && (
                            <span className="text-sm font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mt-2 inline-block">
                                Changes pending Admin review.
                            </span>
                       )}
                    </div>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-8 overflow-y-auto" style={{maxHeight: 'calc(90vh - 180px)'}}>
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><strong className="font-bold">Error: </strong><span className="block sm:inline">{error}</span></div>}
                        
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4 flex items-center"><Factory className="w-5 h-5 mr-2"/> Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="name" label="Name *" type="text" onChange={handleInputChange} required value={formData.name} isSubmitting={isSubmitting} />
                                <FormInput id="grade" label="Grade *" type="select" onChange={handleInputChange} required value={formData.grade} isSubmitting={isSubmitting}>
                                    <option value="">Select Grade *</option>
                                        <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                <option value="Grade C">Grade C</option>
                                <option value="Grade D">Grade D</option>
                                </FormInput>
                                <FormInput id="owner_name" label="Warehouse Developer / Owner Name *" type="text" onChange={handleInputChange} required value={formData.owner_name} isSubmitting={isSubmitting} />
                                <FormInput id="status" label="Status *" type="select" onChange={handleInputChange} required value={formData.status} isSubmitting={isSubmitting}>
                                    <option value="">Select Status *</option>
                                    <option value="Available">Available</option>
                                    <option value="Occupied">Occupied</option>
                                    <option value="Under Maintenance">Under Maintenance</option>
                                </FormInput>
                            </div>
                        </div>
                        <div className="p-5 rounded-xl border border-green-200 bg-green-50/70">
                              <h3 className="text-lg font-bold text-green-700 mb-4 flex items-center"><MapPin className="w-5 h-5 mr-2"/> Location & Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="city" label="City *" type="text" onChange={handleInputChange} required value={formData.city} isSubmitting={isSubmitting} />
                                <FormInput id="location" label="Location" type="text" onChange={handleInputChange} value={formData.location} isSubmitting={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="url" onChange={handleInputChange} value={formData.google_location} isSubmitting={isSubmitting} />
                                <FormInput id="contact_no" label="Contact No. *" type="tel" onChange={handleInputChange} required value={formData.contact_no} isSubmitting={isSubmitting} />
                                <FormInput id="alternate_no" label="Alternate Contact No." type="tel" onChange={handleInputChange} value={formData.alternate_no} isSubmitting={isSubmitting} />
                                <FormInput id="email_id" label="Email ID" type="email" onChange={handleInputChange} value={formData.email_id} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                         <div className="p-5 rounded-xl border border-purple-200 bg-purple-50/70">
                            <h3 className="text-lg font-bold text-purple-700 mb-4">Property & Area Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="saleable_area" label="Saleable Area (sqft) *" type="number" onChange={handleInputChange} required value={formData.saleable_area} isSubmitting={isSubmitting} />
                                <FormInput id="carpet_area" label="Carpet Area (sqft) *" type="number" onChange={handleInputChange} required value={formData.carpet_area} isSubmitting={isSubmitting} />
                                <FormInput id="floor" label="Floor *" type="text" onChange={handleInputChange} required value={formData.floor} isSubmitting={isSubmitting} />
                                <FormInput id="type_of_flooring" label="Type of Flooring" type="text" onChange={handleInputChange} value={formData.type_of_flooring} isSubmitting={isSubmitting} />
                                <FormInput id="flooring_size" label="Flooring Load/Size" type="text" onChange={handleInputChange} value={formData.flooring_size} isSubmitting={isSubmitting} />
                                <FormInput id="side_height" label="Side Height" type="text" onChange={handleInputChange} value={formData.side_height} isSubmitting={isSubmitting} />
                                <FormInput id="center_height" label="Centre Height" type="text" onChange={handleInputChange} value={formData.center_height} isSubmitting={isSubmitting} />
                                <FormInput id="canopy" label="Canopy" type="select" onChange={handleInputChange} value={formData.canopy} isSubmitting={isSubmitting}>
                                    <option value="">Select</option>
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                </FormInput>
                                <FormInput id="fire_sprinkler" label="Fire Sprinklers" type="select" onChange={handleInputChange} value={formData.fire_sprinkler} isSubmitting={isSubmitting}>
                                    <option value="">Select</option>
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                </FormInput>
                                <FormInput id="terrace" label="Terrace *" type="select" onChange={handleInputChange} required value={formData.terrace} isSubmitting={isSubmitting}>
                                    <option value="">Select *</option>
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                </FormInput>
                                <FormInput id="no_of_cars" label="No. of Car Parks" type="number" onChange={handleInputChange} value={formData.no_of_cars} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-5 rounded-xl border border-yellow-300 bg-yellow-50/70">
                            <h3 className="text-lg font-bold text-yellow-800 mb-4 flex items-center"><DollarSign className="w-5 h-5 mr-2"/> Pricing & Agreement Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="rent_per_sqft" label="Rent Per Sqft" type="number" onChange={handleInputChange} value={formData.rent_per_sqft} isSubmitting={isSubmitting} />
                                <FormInput id="cam_per_sqft" label="CAM Per Sqft" type="number" onChange={handleInputChange} value={formData.cam_per_sqft} isSubmitting={isSubmitting} />
                                <FormInput id="agreement_period" label="Agreement Period *" type="text" onChange={handleInputChange} required value={formData.agreement_period} isSubmitting={isSubmitting} />
                                <FormInput id="lockin_period" label="Lock-in Period *" type="text" onChange={handleInputChange} required value={formData.lockin_period} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                    </div>
                    <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                        <button type="button" onClick={() => navigate('/inventory/warehouses')} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50">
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

export default EditWarehouseInventoryPage;