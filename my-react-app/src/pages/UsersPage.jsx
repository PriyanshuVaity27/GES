import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, UserPlus, X, Shield, User as UserIcon } from 'lucide-react';
import DataTable from '../components/DataTable';
import MoreInfoModal from '../components/MoreInfoModal';

const AddUserModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ username: '', password: '', role: 'user' });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ username: '', password: '', role: 'user' });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-t-2xl text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg"><UserPlus size={24} /></div>
            <h2 className="text-2xl font-bold">Add New User</h2>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Username <span className="text-red-500">*</span></label>
            <input type="text" required value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} placeholder="Enter username" className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password <span className="text-red-500">*</span></label>
            <input type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="Enter password" className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Role <span className="text-red-500">*</span></label>
            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-300 transition">Cancel</button>
            <button type="submit" className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition shadow-md hover:shadow-lg">Add User</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const UsersPage = () => {
  const [users, setUsers] = useState([
    { id: 1, username: 'admin', role: 'admin', status: 'Active', created_at: '2025-01-01' },
    { id: 2, username: 'john_doe', role: 'user', status: 'Active', created_at: '2025-01-15' },
    { id: 3, username: 'jane_smith', role: 'user', status: 'Active', created_at: '2025-02-01' },
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

  const handleAddUser = (userData) => {
    const newUser = {
      id: users.length + 1,
      ...userData,
      status: 'Active',
      created_at: new Date().toISOString().split('T')[0]
    };
    setUsers([...users, newUser]);
    alert(`User "${userData.username}" added successfully!`);
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { key: 'username', label: 'Username' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
    { key: 'created_at', label: 'Created Date' }
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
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

      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
            <input type="text" placeholder="Search by username..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
          </div>
          <div className="flex items-center justify-center sm:justify-start bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-200">
            <Shield className="text-indigo-600 mr-2" size={20} />
            <span className="text-sm font-semibold text-indigo-700">{filteredUsers.length} Active Users</span>
          </div>
        </div>
      </div>

      <DataTable data={filteredUsers} columns={columns} onView={(row) => setInfoModal({ isOpen: true, data: row })} onEdit={(row) => alert(`Edit user: ${row.username} (Feature coming soon)`)} onDelete={(row) => confirm(`Delete user: ${row.username}?`) && setUsers(users.filter(u => u.id !== row.id))} />

      <AddUserModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSubmit={handleAddUser} />
      <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="User Details" />
    </div>
  );
};

export default UsersPage;
