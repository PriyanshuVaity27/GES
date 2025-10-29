import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, Search, UserPlus, X, Shield, User as UserIcon,
  Eye, EyeOff // Icons for password toggle
} from 'lucide-react';
import DataTable from '../components/DataTable'; // Assuming path is correct
import MoreInfoModal from '../components/MoreInfoModal'; // Assuming path is correct

const API_BASE_URL = 'http://localhost:5000/api/users'; // Adjust if needed

// --- Add User Modal Component ---
const AddUserModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ username: '', password: '', role: 'user' });
  const [showPassword, setShowPassword] = useState(false); // State for visibility

  // Reset form when modal opens or closes (optional but good practice)
  useEffect(() => {
    if (!isOpen) {
      setFormData({ username: '', password: '', role: 'user' });
      setShowPassword(false);
    }
  }, [isOpen]);


  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password || !formData.role) {
      alert("Please fill in all required fields.");
      return;
    }
    onSubmit(formData); // Call the API function passed from parent
    // Parent component (UsersPage) will handle closing on success/error
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-t-2xl text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg"><UserPlus size={24} /></div>
            <h2 className="text-2xl font-bold">Add New User</h2>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition"><X size={24} /></button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Username Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Username <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              placeholder="Enter username"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
             />
          </div>

          {/* Password Input with Toggle */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password <span className="text-red-500">*</span></label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength="8" // Add minLength validation
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Enter password (min 8 characters)"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition pr-10"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-indigo-600 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Role Select */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Role <span className="text-red-500">*</span></label>
            <select
              value={formData.role} // Use 'user' for frontend display, map to 'employee' on submit
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white"
             >
              <option value="user">User</option> {/* Display Value */}
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Form Buttons */}
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-300 transition">Cancel</button>
            <button type="submit" className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition shadow-md hover:shadow-lg">Add User</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};


// --- Main Users Page Component ---
const UsersPage = () => {
  // State Variables
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false); // State for Add Modal
  const [infoModal, setInfoModal] = useState({ isOpen: false, data: null }); // State for Info Modal
  const navigate = useNavigate();

  // Fetch Users from API on component mount
  useEffect(() => {
    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('userToken');
            if (!token) {
              // Handle case where user is not logged in
              navigate('/login'); // Redirect to login
              return;
            }
            const response = await fetch(API_BASE_URL, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) {
              const errData = await response.json();
              throw new Error(errData.message || 'Failed to fetch users');
            }
            const data = await response.json();
            // Map role 'employee' to 'User' for display
            setUsers(data.map(u => ({...u, displayRole: u.role === 'employee' ? 'User' : 'Admin' })));
        } catch (error) {
            console.error("Error fetching users:", error);
            alert("Error fetching users: " + error.message);
            // Optionally redirect on auth error
            if (error.message.includes("authorized")) navigate('/login');
        } finally {
            setIsLoading(false);
        }
    };
    fetchUsers();
  }, [navigate]); // Add navigate to dependency array

  // Handle Adding a New User (API Call)
  const handleAddUser = async (userData) => {
    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        // Map frontend role 'user' back to backend 'employee'
        body: JSON.stringify({
          ...userData,
          role: userData.role === 'user' ? 'employee' : userData.role
        }),
      });

      const newUser = await response.json();

      if (!response.ok) {
        throw new Error(newUser.message || 'Failed to add user');
      }

      // Add user returned from API to state
      setUsers([{...newUser, displayRole: newUser.role === 'employee' ? 'User' : 'Admin'}, ...users]);
      alert(`User "${newUser.username}" added successfully!`);
      setIsAddModalOpen(false); // Close modal on success

    } catch (error) {
      console.error("Error adding user:", error);
      alert(`Error adding user: ${error.message}`);
      // Keep modal open on error for correction
    }
  };

  // Handle Deleting a User (API Call)
  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete user: ${username}?`)) {
        return;
    }
    try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${API_BASE_URL}/${userId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
           const errData = await response.json();
           throw new Error(errData.message || 'Failed to delete user');
        }
        setUsers(users.filter(u => u._id !== userId)); // Use _id from MongoDB
        alert(`User "${username}" deleted successfully!`);
    } catch (error) {
        console.error("Error deleting user:", error);
        alert("Error deleting user: " + error.message);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Define columns for the DataTable
  const columns = [
    { key: 'username', label: 'Username' },
    { key: 'displayRole', label: 'Role' }, // Use displayRole
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created Date', format: (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString() : 'N/A' } // Format date
  ];

  // Loading State UI
  if (isLoading) return <div className="p-6 text-center text-lg font-medium">Loading users...</div>;

  // Main Page Render
  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">User Management</h1>
            <p className="text-purple-100 text-sm sm:text-base">Manage system users and access control</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto flex items-center justify-center bg-white text-indigo-600 font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all">
            <Plus size={20} className="mr-2" />Add User
          </button>
        </div>
      </div>

      {/* Search and Count Section */}
      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
             />
          </div>
          <div className="flex items-center justify-center sm:justify-start bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-200">
            <Shield className="text-indigo-600 mr-2" size={20} />
            <span className="text-sm font-semibold text-indigo-700">{filteredUsers.length} Users Found</span>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredUsers}
        columns={columns}
        rowKey="_id" // Use MongoDB's _id as the unique key
        onView={(row) => setInfoModal({ isOpen: true, data: row })}
        onEdit={(row) => navigate(`/users/edit/${row._id}`)} // Navigate to Edit page
        onDelete={(row) => handleDeleteUser(row._id, row.username)} // Call delete handler
      />

      {/* Modals */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddUser}
      />
      <MoreInfoModal
        isOpen={infoModal.isOpen}
        onClose={() => setInfoModal({ isOpen: false, data: null })}
        data={infoModal.data}
        title="User Details"
      />
    </div>
  );
};

export default UsersPage;