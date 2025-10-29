import React, { useState } from 'react';
import { Search, Edit, Trash2, Info } from 'lucide-react';
const ContactActions = () => <div className="flex space-x-2 justify-center"><button className="p-1.5 rounded-md text-indigo-600 hover:bg-indigo-100" title="Edit"><Edit size={18} /></button><button className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100" title="More Info"><Info size={18} /></button><button className="p-1.5 rounded-md text-red-600 hover:bg-red-100" title="Delete"><Trash2 size={18} /></button></div>;

const CorporateDevelopersPage = () => {
    const SUB_TITLE = "Corporate Developers";
    const COLUMNS = ["NAME", "CONTACT", "CERTIFICATION", "PROJECT COUNT", "RATING", "STATUS", "ACTIONS"];
    const [searchTerm, setSearchTerm] = useState('');
    const developerContacts = []; // Placeholder data

    return (
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 font-sans">{SUB_TITLE}</h2>
            <p className="text-sm text-gray-500 mb-4">Showing {developerContacts.length} of 0 results</p>
            <div className="flex justify-end mb-4"><div className="relative w-full md:w-1/3"><input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg pr-10 focus:ring-indigo-500 focus:border-indigo-500" /><Search size={18} className="absolute right-3 top-2.5 text-gray-400" /></div></div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full table-fixed text-left divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                        <tr>{COLUMNS.map((col, index) => (<th key={index} className="py-3 px-4 font-bold whitespace-nowrap" style={{ width: col === 'ACTIONS' ? '120px' : '100px', textAlign: col === 'ACTIONS' ? 'center' : 'left' }}>{col}</th>))}</tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light">
                        {developerContacts.length === 0 && <tr><td colSpan={COLUMNS.length} className="p-8 text-center text-gray-500">No corporate developer records found.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default CorporateDevelopersPage;