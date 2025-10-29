// src/pages/ProjectsPage.jsx
import React from 'react';
import ListLayoutTemplate from './ListLayoutTemplate';

const ProjectsPage = () => {
    // Placeholder Data
    const projects = [
        { name: 'Skyline Tower', status: 'In Progress', client: 'Acme Corp' },
        { name: 'Residential Renovation', status: 'Completed', client: 'J. Smith' },
    ];

    return (
        <ListLayoutTemplate 
            title="Active Projects" 
            dataCount={projects.length} 
            newPath="/projects/new" // This will link to your new project form
        >
            {/* The content below replaces the {children} in the template */}
            
            {/* Search/Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <input 
                    type="text" 
                    placeholder="Filter by Project Name or Status..." 
                    className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                />
            </div>

            {/* Project List (Table/Cards) */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto">
                <table className="min-w-full table-auto text-left">
                    {/* Table Headers... */}
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Project Name</th>
                            <th className="py-3 px-4 font-bold">Status</th>
                            <th className="py-3 px-4 font-bold">Client</th>
                        </tr>
                    </thead>
                    {/* Table Body... */}
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {projects.map((p, index) => (
                            <tr key={index} className="hover:bg-indigo-50/50">
                                <td className="p-4 font-semibold text-slate-800">{p.name}</td>
                                <td className="p-4">
                                    {/* Placeholder Status Badge */}
                                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">{p.status}</span>
                                </td>
                                <td className="p-4 text-gray-500">{p.client}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default ProjectsPage;