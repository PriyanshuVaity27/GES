import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader, Briefcase, Save } from 'lucide-react'; 

// API Endpoints
const API_BASE_URL = 'http://localhost:5000/api/projects';
const ENTITY_TYPE = 'Corporate'; // CRITICAL FIX: Use the simplified discriminator key

// Safely format value from API to local state
const safeValue = (value) => (value === undefined || value === null || value === 0) ? '' : value;

// --- Reusable FormInput Component (Used by this page) ---
const FormInput = ({ id, label, type = 'text', required = false, value, onChange, readOnly, isSubmitting, rows, children, ...props }) => {
    const isSelect = type === 'select';
    const isTextarea = type === 'textarea';
    const inputType = type === 'number' ? 'number' : type;

    return (
        <div className="space-y-1">
            <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
                {label} {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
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
// --- END FormInput ---


const EditCorporateProjectPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate(); 
    const [formData, setFormData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    
    // NOTE: Assuming outletContext contains the master page refresh function
    const { triggerRefresh } = (useOutletContext() || {}); 

    // --- Fetch Existing Project Data (GET /api/projects/:id) ---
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
                
                // CRITICAL FIX #1: Verify the project type before loading
                if (data.project_type !== ENTITY_TYPE) {
                    throw new Error(`Invalid Project Type: Expected ${ENTITY_TYPE}, received ${data.project_type}.`);
                }

                // CRITICAL FIX #2: Map incoming 'name' field to UI field 'corporate_building_name'
                setFormData({
                    ...data,
                    corporate_building_name: data.name, // Use 'name' from backend
                    rent_per_sqft: safeValue(data.rent_per_sqft), // Use safeValue helper for number inputs
                    cam_per_sqft: safeValue(data.cam_per_sqft),
                    // Ensure project_type and name are present in state for submission
                    project_type: data.project_type, 
                    name: data.name 
                });

            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProjectData();
    }, [id]);

    // --- Handle Form State Change ---
    const handleInputChange = (e) => {
        const { id, value, type } = e.target;
        
        setFormData(prevData => {
            const val = type === 'number' && value !== '' ? Number(value) : value;
            let newData = { ...prevData, [id]: val };

            // CRITICAL FIX #3: Sync UI field 'corporate_building_name' to backend's required 'name' field
            if (id === 'corporate_building_name') {
                newData.name = val; 
            }
            // Add other mapping logic (e.g., if floor_plate_size is mapped to a different UI field)
            
            return newData;
        });
    };

    // --- Handle Submission (PUT /api/projects/:id) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        setError(null);

        // Validation check for required fields (Checking the final formData state)
        if (!formData.name || !formData.grade || !formData.developer_owner || !formData.status || !formData.contact_no || !formData.email || !formData.city || !formData.location || !formData.rent_per_sqft || !formData.cam_per_sqft) {
            setError("Please fill all required fields (marked with *).");
            setIsSubmitting(false);
            return;
        }

        // Prepare data: filter out MongoDB metadata and unnecessary UI fields
        const dataToSend = Object.keys(formData).reduce((acc, key) => {
            // Include all necessary fields but exclude temporary/metadata fields
            if (!key.startsWith('_') && key !== 'createdAt' && key !== 'updatedAt' && key !== 'corporate_building_name') {
                 acc[key] = formData[key];
            }
            return acc;
        }, {});
        
        // Ensure the Mongoose discriminator key is present in the payload (optional but safer)
        dataToSend.project_type = ENTITY_TYPE;

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT', 
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(dataToSend),
            });

            const result = await response.json();

            // Handle 200 (Admin OK) OR 202 (Employee Pending Action)
            if (!response.ok && response.status !== 202) {
                throw new Error(result.message || 'Failed to update project.');
            }
            
            alert(`Success: ${result.message}`);
            
            // Trigger master page/list refresh
            if (triggerRefresh) triggerRefresh();
            
            // Navigate back to the corporate list
            navigate('/projects/corporate'); 

        } catch (error) {
            console.error('Update Error:', error.message);
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Render Logic ---
    if (isLoading) return <div className="p-10 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Project Data...</div>;
    if (error) return <div className="p-10 text-center text-red-500">Error: {error}</div>;
    if (!formData) return <div className="p-10 text-center text-gray-500">No data found.</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                
                {/* Page Header */}
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-white">
                    <div>
                       <button onClick={() => navigate(-1)} disabled={isSubmitting} className="flex items-center text-sm text-gray-600 hover:text-indigo-600 mb-2 transition-colors">
                           <ArrowLeft size={16} className="mr-1" /> Back to Corporate List
                       </button>
                       <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">Edit Corporate Project</h2>
                       <p className="text-sm text-gray-500">Project: {formData.name}</p>
                       {formData.isPending && (
                            <span className="text-sm font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mt-2 inline-block">
                                Changes pending Admin review.
                            </span>
                       )}
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Make the form content scrollable */}
                    <div className="p-6 space-y-8 overflow-y-auto" style={{maxHeight: 'calc(90vh - 180px)'}}> 
                        {/* Error Display */}
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><strong className="font-bold">Error: </strong><span className="block sm:inline">{error}</span></div>}
                        
                        {/* 1. BASIC INFORMATION SECTION */}
                        <div className="p-5 rounded-xl border border-blue-200 bg-blue-50">
                            <h3 className="text-lg font-bold text-blue-800 border-b pb-2 mb-4">Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <FormInput id="corporate_building_name" label="Corporate Building Name" required value={formData.corporate_building_name} onChange={handleInputChange} disabled={isSubmitting} />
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

                        {/* 2. CONTACT INFORMATION */}
                        <div className="p-5 rounded-xl border border-green-200 bg-green-50/70">
                            <h3 className="text-lg font-bold text-green-700 mb-4">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormInput id="contact_no" label="Contact No. *" type="tel" onChange={handleInputChange} required value={formData.contact_no} isSubmitting={isSubmitting} />
                                <FormInput id="alternate_no" label="Alternate No." type="tel" onChange={handleInputChange} value={formData.alternate_no} isSubmitting={isSubmitting} />
                                <FormInput id="email" label="Email *" type="email" onChange={handleInputChange} required value={formData.email} isSubmitting={isSubmitting} />
                            </div>
                        </div>

                        {/* 3. LOCATION DETAILS */}
                        <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/70">
                            <h3 className="text-lg font-bold text-indigo-700 mb-4">Location Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput id="city" label="City *" type="text" onChange={handleInputChange} required value={formData.city} isSubmitting={isSubmitting} />
                                <FormInput id="location" label="Location *" type="text" onChange={handleInputChange} required value={formData.location} isSubmitting={isSubmitting} />
                                <FormInput id="google_location" label="Google Location" type="url" onChange={handleInputChange} value={formData.google_location} isSubmitting={isSubmitting} />
                                <FormInput id="landmarks" label="Landmarks" type="text" onChange={handleInputChange} value={formData.landmarks} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                        
                        {/* 4. CORPORATE BUILDING DETAILS (Rents, Floors, Specs) */}
                        <div className="p-5 rounded-xl border border-red-200 bg-red-50">
                            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-4">Corporate Building Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <FormInput id="no_of_floors" label="No. of Floors" type="number" onChange={handleInputChange} value={formData.no_of_floors} isSubmitting={isSubmitting} />
                                <FormInput id="floor_plate_size" label="Floor Plate Size (sqft)" type="text" onChange={handleInputChange} value={formData.floor_plate_size} isSubmitting={isSubmitting} />
                                <FormInput id="rent_per_sqft" label="Rent (per Sq.ft) *" type="number" onChange={handleInputChange} required value={formData.rent_per_sqft} isSubmitting={isSubmitting} />
                                <FormInput id="cam_per_sqft" label="CAM (per Sq.ft) *" type="number" onChange={handleInputChange} required value={formData.cam_per_sqft} isSubmitting={isSubmitting} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <FormInput id="amenities" label="Amenities" type="textarea" rows={2} onChange={handleInputChange} value={formData.amenities} isSubmitting={isSubmitting} />
                                <FormInput id="remark" label="Remark" type="textarea" rows={3} onChange={handleInputChange} value={formData.remark} isSubmitting={isSubmitting} />
                            </div>
                        </div>
                    </div>
                    
                    {/* Action Buttons Footer */}
                    <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                        <button type="button" onClick={() => navigate('/projects/corporate')} disabled={isSubmitting} className="bg-white text-gray-700 border border-gray-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50">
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

export default EditCorporateProjectPage;