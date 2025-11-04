import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader, ShoppingBag } from 'lucide-react'; 

const API_BASE_URL = 'http://localhost:5000/api/projects';
const ENTITY_TYPE = 'ProjectMall'; 

const FormInput = ({ id, label, type = 'text', required = false, value, onChange, readOnly, isSubmitting, rows, children, ...props }) => {
    const isSelect = type === 'select';
    const isTextarea = type === 'textarea';
    const inputType = type === 'number' ? 'number' : type;
    const safeValue = (value) => (value === undefined || value === null) ? '' : value;
    return (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
            {isSelect ? (
                <select id={id} name={id} onChange={onChange} required={required} value={safeValue(value)} disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition" {...props}>{children}</select>
            ) : isTextarea ? (
                <textarea id={id} name={id} onChange={onChange} required={required} value={safeValue(value)} rows={rows || "3"} disabled={isSubmitting || readOnly} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition" {...props} />
            ) : (
                <input id={id} name={id} type={inputType} onChange={onChange} required={required} value={safeValue(value)} disabled={isSubmitting || readOnly} className={`w-full p-2.5 border rounded-lg disabled:bg-gray-50 transition`} {...props} />
            )}
        </div>
    );
};

const EditRetailMallProjectPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate(); 
    const outletContext = useOutletContext() || {};
    const { triggerMasterRefresh: triggerRefresh } = outletContext; 
    
    const [formData, setFormData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProjectData = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('userToken');
                const response = await fetch(`${API_BASE_URL}/${id}`, { 
                    headers: { 'Authorization': `Bearer ${token}` } 
                });
                if (!response.ok) throw new Error('Failed to fetch project data or access denied.');
                const data = await response.json();
                
                if (data.project_type !== ENTITY_TYPE) {
                    throw new Error(`Invalid Project Type: Expected ${ENTITY_TYPE}, received ${data.project_type}.`);
                }
                
                // Map database fields back to form fields
                setFormData({
                    ...data,
                    mall_name: data.project_name,
                    total_area_sqft: data.floor_plate_size // Or data.total_area_sqft if you add it to schema
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProjectData();
    }, [id]);

    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        // Map UI fields to backend schema
        if (id === 'mall_name') {
            setFormData((prevData) => ({ 
                ...prevData,
                mall_name: value,
                project_name: value // Sync with base project_name
            }));
        } else if (id === 'total_area_sqft') {
            setFormData((prevData) => ({
                ...prevData,
                total_area_sqft: value,
                floor_plate_size: value // Map to base schema
            }));
        } else {
            setFormData((prevData) => ({ 
                ...prevData, 
                [id]: type === 'number' && value !== '' ? Number(value) : value 
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);

        // Validation
        const requiredFields = ['mall_name', 'grade', 'developer_owner', 'status', 'contact_no', 'email', 'city', 'location', 'total_area_sqft', 'rent_per_sqft', 'cam_per_sqft'];
        const isValid = requiredFields.every(field => formData[field] !== '' && formData[field] !== null && formData[field] !== undefined);
        
        if (!isValid) {
             setError('Please fill out all required fields.');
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
                throw new Error(result.message || 'Failed to update project.');
            }
            
            alert(`Success: ${result.message}`);
            if (triggerRefresh) triggerRefresh();
            navigate('/projects/retail'); 
        } catch (error) {
            console.error('Update Error:', error.message);
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Project Data...</div>;
    if (error) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!formData) return <div className="p-10 text-center text-gray-500">No data found.</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <button onClick={() => navigate(-1)} disabled={isSubmitting} className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors">
                            <ArrowLeft size={16} className="mr-1" /> Back to List
                        </button>
                        <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Retail/Mall Project</h2>
                        <p className="text-sm text-gray-500">Project: {formData.project_name}</p>
                        {formData.isPending && (
                            <span className="text-sm font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mt-2 inline-block">
                                Changes pending Admin review.
                            </span>
                        )}
                    </div>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6 overflow-y-auto">
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><strong className="font-bold">Error: </strong><span className="block sm:inline">{error}</span></div>}
                        
                        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                            <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <FormInput id="mall_name" label="Retail / Mall Name" required value={formData.mall_name} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="grade" label="Grade" type="select" required value={formData.grade} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="">Select Grade *</option>
                                        <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                <option value="Grade C">Grade C</option>
                                <option value="Grade D">Grade D</option>
                                </FormInput>
                                <FormInput id="developer_owner" label="Developer / Owner" required value={formData.developer_owner} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="status" label="Status" type="select" required value={formData.status} onChange={handleInputChange} disabled={isSubmitting}>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Under Construction">Under Construction</option>
                                </FormInput>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-green-200 bg-green-50">
                            <h3 className="text-lg font-bold text-green-800 border-b pb-2 mb-4">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="contact_no" label="Contact No." type="tel" required value={formData.contact_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="alternate_no" label="Alternate No." type="tel" value={formData.alternate_no} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="email" label="Email" type="email" required value={formData.email} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50">
                            <h3 className="text-lg font-bold text-indigo-800 border-b pb-2 mb-4">Location Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="city" label="City" required value={formData.city} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="location" label="Location" required value={formData.location} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="url" value={formData.google_location} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="landmarks" label="Landmarks" value={formData.landmarks} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Retail / Mall Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="total_area_sqft" label="Total Area (sqft)" type="number" required value={formData.total_area_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="efficiency_percent" label="Efficiency (%)" type="number" value={formData.efficiency_percent} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="floor_plate_area_sqft" label="Floor Plate Area (sqft)" type="number" value={formData.floor_plate_area_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <FormInput id="rent_per_sqft" label="Rent (per Sq.ft)" type="number" required value={formData.rent_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="cam_per_sqft" label="CAM (per Sq.ft)" type="number" required value={formData.cam_per_sqft} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <FormInput id="amenities" label="Amenities" type="textarea" value={formData.amenities} onChange={handleInputChange} disabled={isSubmitting} />
                                <FormInput id="remark" label="Remark" type="textarea" value={formData.remark} onChange={handleInputChange} disabled={isSubmitting} />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end items-center p-6 border-t border-gray-200 bg-white rounded-b-xl">
                        <button type="button" onClick={() => navigate('/projects/retail')} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50">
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

export default EditRetailMallProjectPage;