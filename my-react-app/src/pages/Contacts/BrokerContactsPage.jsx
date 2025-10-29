import React, { useState } from 'react';
import { Search, Edit, Trash2, Info } from 'lucide-react';

// NOTE: This component assumes ContactActions is defined or imported, 
// as it was in the previous step.
const ContactActions = ({ contactId, contactName, type }) => {
    const handleUpdate = () => { alert(`Editing ${type} contact: ${contactName}`); };
    const handleDelete = () => { if (window.confirm(`Are you sure you want to delete ${contactName}?`)) { console.log(`Deleting ${type} ID: ${contactId}`); } };
    const handleMoreInfo = () => { alert(`Showing detailed info for ${contactName}`); };

    return (
        <div className="flex space-x-2 justify-center">
            <button onClick={handleUpdate} className="p-1.5 rounded-md text-indigo-600 hover:bg-indigo-100 transition duration-150" title="Edit"><Edit size={18} /></button>
            <button onClick={handleMoreInfo} className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition duration-150" title="More Info"><Info size={18} /></button>
            <button onClick={handleDelete} className="p-1.5 rounded-md text-red-600 hover:bg-red-100 transition duration-150" title="Delete"><Trash2 size={18} /></button>
        </div>
    );
};

const BrokerContactsPage = () => {
    const SUB_TITLE = "Broker Contacts";
    // Final list of columns including ACTIONS
    const COLUMNS = ["BROKER NAME", "TYPE", "LOCATION COVERED", "REMARK", "CONTACT NAME", "DESIGNATION", "CONTACT NO.", "EMAIL ID", "CITY", "DEPARTMENT", "ACTIONS"];
    const TOTAL_COUNT = 1;
    
    const [searchTerm, setSearchTerm] = useState('');
    const brokerContacts = [
        { 
            id: 1, 
            brokerName: 'Apex Brokers Ltd', 
            type: 'Commercial', 
            locationCovered: 'Metro Region',
            contactName: 'Jane Smith',
            designation: 'Senior Broker',
            contactNo: '555-5001',
            emailId: 'jane@apex.com',
        }
    ];

    return (
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 font-sans">{SUB_TITLE}</h2>
            <p className="text-sm text-gray-500 mb-4">Showing {brokerContacts.length} of {TOTAL_COUNT} results</p>

            <div className="flex justify-end mb-4">
                <div className="relative w-full md:w-1/3">
                    <input type="text" placeholder="Search by Broker Name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg pr-10 focus:ring-indigo-500 focus:border-indigo-500" />
                    <Search size={18} className="absolute right-3 top-2.5 text-gray-400" />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full table-fixed text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>
                            {COLUMNS.map((col, index) => (<th key={index} className="py-3 px-4 font-bold whitespace-nowrap" style={{ width: col === 'ACTIONS' ? '120px' : (index === 0 ? '150px' : '100px'), textAlign: col === 'ACTIONS' ? 'center' : 'left' }}>{col}</th>))}
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light">
                        {brokerContacts.map((contact) => (
                            <tr key={contact.id} className="hover:bg-gray-50 transition">
                                <td className="p-4 font-semibold text-slate-800">{contact.brokerName}</td>
                                <td className="p-4 text-gray-500">{contact.type}</td>
                                <td className="p-4 text-center">{contact.locationCovered}</td>
                                <td className="p-4 text-center">N/A</td> 
                                <td className="p-4 text-center">{contact.contactName}</td>
                                <td className="p-4 text-center">{contact.designation}</td>
                                <td className="p-4 text-center">{contact.contactNo}</td>
                                <td className="p-4 text-center">{contact.emailId}</td>
                                <td className="p-4 text-center">N/A</td>
                                <td className="p-4 text-center">N/A</td>

                                {/* Actions Cell */}
                                <td className="p-4">
                                    <ContactActions contactId={contact.id} contactName={contact.brokerName} type="Broker" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BrokerContactsPage;