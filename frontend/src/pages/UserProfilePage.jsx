import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { User, Mail, MapPin, Save, KeyRound, Upload, X } from 'lucide-react';

const UserProfilePage = () => {
    // useNavigate hook for redirection
    const navigate = useNavigate();

    // 1. Initial State: Placeholder for user data fetched from an API
    const [userData] = useState({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin.user@buildercrm.com',
        phone: '555-123-4567',
        location: 'Mumbai, India',
        profilePic: null, 
    });
    
    // State to track changes and enable/disable the Save button
    const [isEditing, setIsEditing] = useState(false);
    // State to hold form input changes temporarily
    const [formChanges, setFormChanges] = useState(userData);

    const fileInputRef = useRef(null); 

    const handleInputChange = (e) => {
        setFormChanges({
            ...formChanges,
            [e.target.id]: e.target.value,
        });
        setIsEditing(true);
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormChanges({
                ...formChanges,
                profilePic: file,
            });
            setIsEditing(true);
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        
        // 1. Log and process data (API call would go here)
        console.log('Profile updated and submitted. Navigating to Dashboard.');
        
        // 2. Clear editing status
        setIsEditing(false);
        
        // 3. 🎯 NAVIGATION FIX: Redirect user to the dashboard
        navigate('/dashboard'); 
    };

    const handleCancel = () => {a
        // Revert form changes back to the last saved state
        setFormChanges(userData);
        setIsEditing(false);
    };

    // --- Reusable Form Input Component ---
    const InputField = ({ id, label, icon: Icon, readOnly = false, value, required = false, ...props }) => (
        <div className="space-y-1">
            <label htmlFor={id} className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                <Icon size={16} className="text-indigo-500" />
                <span>{label} {required && <span className="text-red-500">*</span>}</span>
            </label>
            <input
                id={id}
                value={value}
                onChange={handleInputChange}
                readOnly={readOnly}
                required={required}
                className={`w-full p-3 border rounded-lg shadow-sm transition duration-200 focus:ring-2 focus:ring-indigo-500 ${readOnly ? 'bg-gray-50 text-gray-600 cursor-not-allowed border-gray-200' : 'bg-white border-indigo-300'}`}
                {...props}
            />
        </div>
    );

    const photoURL = formChanges.profilePic instanceof File ? URL.createObjectURL(formChanges.profilePic) : (formChanges.profilePic || 'https://via.placeholder.com/150?text=Upload+Photo');

    return (
        <div className="max-w-4xl mx-auto space-y-8 p-6 bg-white rounded-2xl shadow-2xl border border-gray-100">
            
            <header className="border-b pb-4">
                <h1 className="text-3xl font-extrabold text-slate-800 flex items-center space-x-3">
                    <User size={30} className="text-indigo-600" />
                    <span>Manage User Profile</span>
                </h1>
                <p className="text-gray-500 mt-1">Update your personal details and security information.</p>
            </header>
            
            <form onSubmit={handleSave} className="space-y-6">

                {/* --- Photo Upload Section --- */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-8 p-5 border border-gray-100 rounded-xl bg-gray-50">
                    <div className="relative">
                        <img 
                            src={photoURL}
                            alt="Profile"
                            className="w-28 h-28 object-cover rounded-full border-4 border-white shadow-md"
                        />
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handlePhotoChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full text-white hover:bg-indigo-700 transition"
                            title="Change Photo"
                        >
                            <Upload size={16} />
                        </button>
                    </div>

                    <div className="pt-4">
                        <h3 className="text-xl font-bold text-slate-800">Profile Photo</h3>
                        <p className="text-sm text-gray-500">Upload a new picture (max 5MB).</p>
                    </div>
                </div>

                {/* --- 1. Personal and Contact Information --- */}
                <div className="space-y-4 p-5 border border-indigo-100 rounded-xl bg-indigo-50/50">
                    <h3 className="text-xl font-bold text-indigo-700">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField id="firstName" label="First Name" icon={User} value={formChanges.firstName} required />
                        <InputField id="lastName" label="Last Name" icon={User} value={formChanges.lastName} required />
                        <InputField id="email" label="Email Address" icon={Mail} value={formChanges.email} type="email" required />
                        <InputField id="phone" label="Phone Number" icon={Mail} value={formChanges.phone} type="tel" />
                        <InputField id="location" label="Location" icon={MapPin} value={formChanges.location} />
                        {/* 🎯 REMOVED: User Role field as requested */}
                    </div>
                </div>

                {/* --- 2. Security --- */}
                <div className="space-y-4 p-5 border border-red-100 rounded-xl bg-red-50/50">
                    <h3 className="text-xl font-bold text-red-700 flex items-center space-x-2">
                        <KeyRound size={20} />
                        <span>Security</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Removed Status field */}
                        <InputField id="password" label="New Password" icon={KeyRound} type="password" placeholder="Leave blank to keep current" />
                    </div>
                </div>

                {/* --- 3. Action Buttons --- */}
                <div className="flex justify-end space-x-3 pt-4">
                    
                    <button
                        type="button"
                        onClick={handleCancel}
                        className={`py-3 px-6 rounded-lg font-semibold border transition duration-300 ${isEditing ? 'opacity-100' : 'opacity-0 invisible'} text-gray-600 border-gray-300 hover:bg-gray-100`}
                    >
                        <X size={18} className="inline mr-1" /> Cancel
                    </button>
                    
                    <button
                        type="submit"
                        disabled={!isEditing} 
                        className={`py-3 px-6 rounded-lg font-bold shadow-lg transition duration-300 ${isEditing ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-gray-400 text-gray-700 cursor-not-allowed'}`}
                    >
                        <Save size={18} className="inline mr-2" /> Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserProfilePage;