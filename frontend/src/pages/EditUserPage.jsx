// src/pages/EditUserPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User as UserIcon, ArrowLeft, Save,
  Eye, EyeOff // <-- Import Eye icons
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api/users'; // Make sure this is correct

const EditUserPage = () => {
  const { id } = useParams(); // Get user ID from URL
  const navigate = useNavigate();
  // Add 'password' to state, initialized as empty
  const [formData, setFormData] = useState({ username: '', role: 'employee', status: 'Active', password: '' });
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch User Data on Load
  useEffect(() => {
    const fetchUserData = async () => {
      // ... (fetch logic remains the same) ...
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || 'Failed to fetch user data');
        }
        const data = await response.json();
        setFormData({
          username: data.username,
          role: data.role,
          status: data.status,
          password: '', // Initialize password as empty for editing
        });
      } catch (err) {
        setError(err.message);
        alert(`Error fetching user: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, [id]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // 2. Handle Form Submission (Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!formData.username || !formData.role || !formData.status) {
        alert("Please fill in Username, Role, and Status.");
        return;
    }
    // Optional: Add password length validation if password is provided
    if (formData.password && formData.password.length < 8) {
        alert("New password must be at least 8 characters long.");
        return;
    }


    // --- Prepare data to send (exclude empty password) ---
    const updateData = {
        username: formData.username,
        role: formData.role,
        status: formData.status,
    };
    if (formData.password) { // Only include password if it's not empty
        updateData.password = formData.password;
    }
    // --- End Prepare data ---

    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData), // Send prepared data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update user.');
      }

      alert(`User "${result.username}" updated successfully!`);
      navigate('/users'); // Go back to the user list

    } catch (err) {
      setError(err.message);
      alert(`Error updating user: ${err.message}`);
    }
  };

  if (isLoading) return <div className="p-6 text-center">Loading user data...</div>;
  if (error && !isLoading) return <div className="p-6 text-center text-red-500">Error: {error}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto p-4 sm:p-6"
    >
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          {/* ... (Header content remains the same) ... */}
           <div className='flex items-center gap-3'>
             <button
               onClick={() => navigate('/users')}
               className="text-gray-500 hover:text-indigo-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
               title="Back to Users"
             >
               <ArrowLeft size={20} />
             </button>
            <UserIcon className="text-indigo-600" size={24}/>
            <h2 className="text-xl font-semibold text-gray-800">Edit User</h2>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Username */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Username <span className="text-red-500">*</span></label>
            <input
              type="text"
              id="username"
              name="username"
              required
              value={formData.username}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* --- New Password Field with Toggle --- */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">New Password <span className='text-gray-400 text-xs'>(Optional - leave blank to keep current)</span></label>
             <div className="relative">
                <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password" // Ensure name matches state key
                    minLength="8" // Min length validation
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter new password (min 8 chars)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition pr-10" // Added padding-right
                />
                {/* Toggle Button */}
                <button
                    type="button" // Important: prevents form submission
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-indigo-600 focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
             </div>
          </div>
          {/* --- End New Password Field --- */}

          {/* Role Select */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role <span className="text-red-500">*</span></label>
            <select
              id="role"
              name="role"
              required
              value={formData.role} // Should be 'employee' or 'admin'
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white"
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Status Select */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status <span className="text-red-500">*</span></label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={() => navigate('/users')}
              className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <Save size={18} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default EditUserPage;