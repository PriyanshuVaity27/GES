import React from 'react';
import { Link } from 'react-router-dom';
import ListLayoutTemplate from './ListLayoutTemplate';

// --- Contact Table Row Component ---
const ContactRow = ({ name, company, email, phone, path }) => (
    <tr className="border-b border-gray-100 hover:bg-indigo-50/50 transition duration-150">
        {/* Name: Primary link to detail page */}
        <td className="p-4">
            <Link to={path} className="font-semibold text-slate-800 hover:text-indigo-600 transition duration-150">
                {name}
            </Link>
        </td>
        {/* Company */}
        <td className="p-4 text-gray-500 font-sans">{company}</td>
        {/* Email */}
        <td className="p-4 text-indigo-600 font-sans hover:underline">
            <a href={`mailto:${email}`}>{email}</a>
        </td>
        {/* Phone */}
        <td className="p-4 text-gray-500 font-sans">{phone}</td>
    </tr>
);


const ContactsPage = () => {
    // Placeholder Data (Matches the structure of the Contact entity)
    const contacts = [
        { name: 'Alice Johnson', company: 'Acme Corp', email: 'alice@acme.com', phone: '(555) 100-1001', id: 1 },
        { name: 'Bob Williams', company: 'Residential Client #21', email: 'bob@example.com', phone: '(555) 100-1002', id: 2 },
        { name: 'Charlie Davis', company: 'Parkside Retail', email: 'charlie@parkside.com', phone: '(555) 100-1003', id: 3 },
        { name: 'David Lee', company: 'Electricians United', email: 'david@elec-united.com', phone: '(555) 100-1004', id: 4 },
    ];

    return (
        <ListLayoutTemplate 
            title="Contacts" 
            dataCount={contacts.length} 
            newPath="/contacts/new" // Links to a new contact form route
        >
            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
                <input 
                    type="text" 
                    placeholder="Search name, company, or email..." 
                    className="p-3 border border-gray-300 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans"
                />
                <select className="p-3 border border-gray-300 rounded-lg md:w-48 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans">
                    <option value="">All Companies</option>
                    <option value="Acme Corp">Acme Corp</option>
                    <option value="Residential">Residential Clients</option>
                </select>
            </div>

            {/* Contacts List Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-x-auto border border-gray-200">
                <table className="min-w-full table-auto text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            <th className="py-3 px-4 font-bold">Name</th>
                            <th className="py-3 px-4 font-bold">Company</th>
                            <th className="py-3 px-4 font-bold">Email</th>
                            <th className="py-3 px-4 font-bold">Phone</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light divide-y divide-gray-100">
                        {contacts.map((contact) => (
                            <ContactRow
                                key={contact.id}
                                {...contact}
                                path={`/contacts/${contact.id}`} 
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </ListLayoutTemplate>
    );
};

export default ContactsPage;