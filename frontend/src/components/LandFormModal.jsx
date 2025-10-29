// LandModalForm.js
import React, { useState } from 'react';
import FormInput from './FormInput'; // Ensure this component is available

const LandModalForm = ({ isOpen, onClose, onSubmit }) => {
    // 1. FORM STATE: Document fields are initialized to null to hold File objects
    const [formData, setFormData] = useState({
        landParcelName: '',
        zone: 'Commercial',
        city: '',
        location: '',
        areaSqm: '',
        title: '',
        roadWidth: '',
        googleLocation: '',
        connectivity: '',
        advantages: '',
        
        // Document Management fields, initialized to null for file data
        propertyCard: null,
        googleLocationMapping: null,
        plotLayout: null,
        dpRemark: null,
        surveyTitle: null,
        iod: null,
        noc: null,
    });

    // 2. INPUT HANDLER
    const handleInputChange = (e) => {
        const { id, value, type, files } = e.target;

        // Special handling for file inputs
        if (type === 'file') {
            // Store the FileList or null if canceled. We usually only care about the first file.
            setFormData({ ...formData, [id]: files ? files[0] : null });
        } else {
            setFormData({ ...formData, [id]: value });
        }
    };

    // 3. SUBMIT HANDLER
    const handleFormSubmit = (e) => {
        e.preventDefault();
        
        // When submitting file data, you would typically use FormData:
        /*
        const dataToSend = new FormData();
        for (const key in formData) {
            dataToSend.append(key, formData[key]);
        }
        onSubmit(dataToSend); // Submit the FormData object
        */
        
        // For now, we'll just submit the object for demonstration:
        onSubmit(formData);
    };

    // Early exit if modal is not open
    if (!isOpen) return null;

    // 4. MODAL RENDER (Wrapper + Form Content)
    return (
        // Backdrop with semi-transparent black and backdrop-blur for background visibility
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm" 
            onClick={onClose}
        >
            
            {/* Modal Container */}
            <div 
                className="w-full max-w-5xl p-8 bg-white rounded-lg shadow-2xl max-h-[95vh] overflow-y-auto"
                onClick={e => e.stopPropagation()} 
            >
                
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Add New Land Parcel</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-3xl leading-none">
                        &times;
                    </button>
                </div>

                {/* --- START OF FORM CONTENT --- */}

                {/* NOTE: EncType is essential for forms submitting files */}
                <form onSubmit={handleFormSubmit} className="space-y-6" encType="multipart/form-data"> 
                    
                    {/* Basic Information Section - Green Background */}
                    <div className="p-4 rounded-lg bg-green-50/70 border border-green-200">
                        <h3 className="text-lg font-semibold text-green-700 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            
                            <FormInput id="landParcelName" label="Land Parcel Name *" type="text" onChange={handleInputChange} required value={formData.landParcelName} />
                            
                            {/* Zone Dropdown */}
                            <FormInput id="zone" label="Zone *" type="select" onChange={handleInputChange} value={formData.zone} required>
                                <option value="Commercial">Commercial</option>
                                <option value="Residential">Residential</option>
                                <option value="Industrial">Industrial</option>
                                <option value="Mixed Use">Mixed Use</option>
                            </FormInput>
                            
                            <FormInput id="city" label="City *" type="text" onChange={handleInputChange} required value={formData.city} />
                            <FormInput id="location" label="Location *" type="text" onChange={handleInputChange} required value={formData.location} />
                            <FormInput id="areaSqm" label="Area (in Sqm) *" type="number" onChange={handleInputChange} required value={formData.areaSqm} />
                            <FormInput id="title" label="Title *" type="text" onChange={handleInputChange} required value={formData.title} />
                            <FormInput id="roadWidth" label="Road Width" type="text" onChange={handleInputChange} placeholder="e.g., 60 ft" value={formData.roadWidth} />
                            <FormInput id="googleLocation" label="Google Location" type="text" onChange={handleInputChange} placeholder="Paste Maps URL or coordinates" value={formData.googleLocation} />
                        </div>
                    </div>
                    
                    {/* Additional Details Section - Purple Background */}
                    <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-200">
                        <h3 className="text-lg font-semibold text-indigo-700 mb-4">Additional Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput 
                                id="connectivity" 
                                label="Connectivity" 
                                type="textarea" 
                                onChange={handleInputChange} 
                                placeholder="Describe road, rail, or other links..."
                                value={formData.connectivity}
                            />
                            <FormInput 
                                id="advantages" 
                                label="Advantages" 
                                type="textarea" 
                                onChange={handleInputChange} 
                                placeholder="Key selling points or benefits..."
                                value={formData.advantages}
                            />
                        </div>
                    </div>

                    {/* Document Management Section - Grey Background (FILE UPLOAD) */}
                    <div className="p-4 rounded-lg bg-gray-50/70 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Document Management (JPG/PDF Files)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            
                            {/* Document Fields set to type="file" */}
                            <FormInput id="propertyCard" label="Property Card" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="googleLocationMapping" label="Google Location Mapping" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="plotLayout" label="Plot Layout" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="dpRemark" label="DP Remark" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="surveyTitle" label="Survey Title" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="iod" label="IOD" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            <FormInput id="noc" label="NOC" type="file" onChange={handleInputChange} accept=".pdf,.jpg,.jpeg,.png" />
                            
                        </div>
                    </div>
                    
                    {/* Submit Button */}
                    <div className="flex justify-end pt-4">
                        <button 
                            type="submit" 
                            className="px-6 py-2 bg-green-600 text-white font-semibold rounded-md shadow-md hover:bg-green-700 transition duration-150"
                        >
                            <span className="text-xl leading-none">+</span> **Save Land Parcel**
                        </button>
                    </div>
                </form>

                {/* --- END OF FORM CONTENT --- */}

            </div>
        </div>
    );
};

export default LandModalForm;