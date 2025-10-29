import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from './ListLayoutTemplate';

// --- User Table Row Component ---
const UserRow = ({ name, email, role, status, id }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        <td className="p-4 font-semibold text-slate-800">{name}</td>
        <td className="p-4 text-indigo-600 font-sans hover:underline">
            <a href={`mailto:${email}`}>{email}</a>
        </td>
        <td className="p-4 text-gray-500 font-sans">{role}</td>
        <td className="p-4">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{status}</span>
        </td>
        <td className="p-4">
            <button 
                className="text-sm bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-200 transition font-sans"
                aria-label={`Edit user ${name}`}
            >
                Edit
            </button>
        </td>
    </tr>
);

const UsersPage = () => {
    // Placeholder Data
    const users = [
        { name: 'Admin, System', email: 'admin@buildercrm.com', role: 'Admin', status: 'Active', id: 401 },
        { name: 'Jane Doe', email: 'jane.doe@crm.com', role: 'Project Manager', status: 'Active', id: 402 },
        { name: 'John Smith', email: 'john.smith@crm.com', role: 'Sales Rep', status: 'Active', id: 403 },
        { name: 'Mark Wilson', email: 'mark.w@crm.com', role: 'Inventory Clerk', status: 'Inactive', id: 404 },
    ];

    return (
        <ListLayoutTemplate 
            title="Users" 
            dataCount={users.length} 
            newPath="/users/new" 
        >
            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
                <input 
                    type="text" 
                    placeholder="Search by Name or Role..." 
                    className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans"
                />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans">
                    <option value="">Filter by Role</option>
                    <option value="Admin">Admin</option>
                    <option value="Sales">Sales Rep</option>
                </select>
            </div>

            {/* Users List Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Name</th>
                            <th className="py-3 px-4 font-bold">Email</th>
                            <th className="py-3 px-4 font-bold">Role</th>
                            <th className="py-3 px-4 font-bold">Status</th>
                            <th className="py-3 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {users.map((user) => (
                            <UserRow key={user.id} {...user} />
                        ))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default UsersPage;