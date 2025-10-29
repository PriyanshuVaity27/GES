import React, { useState } from 'react'; 
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Download, Upload, Plus, LayoutList } from 'lucide-react';

// --- IMPORT ALL SPECIALIZED CONTACT MODAL COMPONENTS ---
// NOTE: These files must exist in your src/components/contacts/ directory
import ClientContactFormModal from '../../components/contacts/ClientContactFormModal';
import DeveloperContactFormModal from '../../components/contacts/DeveloperContactFormModal';
import IndividualOwnerContactFormModal from '../../components/contacts/IndividualOwnerContactFormModal';
import BrokerContactFormModal from '../../components/contacts/BrokerContactFormModal';
import OtherContactFormModal from '../../components/contacts/OtherContactFormModal';


const CONTACT_TYPES = [
    // Added modal references to the array
    { label: "Client", path: "client", addButton: "+ Add Client", count: 0, modal: ClientContactFormModal },
    { label: "Developer", path: "developer", addButton: "+ Add Developer", count: 0, modal: DeveloperContactFormModal },
    { label: "Individual Owner", path: "individual-owner", addButton: "+ Add Individual Owner", count: 0, modal: IndividualOwnerContactFormModal },
    { label: "Broker", path: "broker", addButton: "+ Add Broker", count: 0, modal: BrokerContactFormModal },
    { label: "Others", path: "others", addButton: "+ Add Others", count: 0, modal: OtherContactFormModal },
];

const ContactsMasterPage = () => {
    // 1. State to control the visibility of the modal popup
    const [isModalOpen, setIsModalOpen] = useState(false); 
    
    const location = useLocation();
    // Determine the active tab based on the current URL path
    const pathSegments = location.pathname.split('/').filter(Boolean);
    // Handles case where URL is '/contacts' (pathSegments.pop() might be 'contacts') or '/contacts/client'
    const activeType = pathSegments.length > 0 ? pathSegments.pop() : CONTACT_TYPES[0].path;

    // Find the configuration for the currently active tab (defaults to 'client' if not found)
    const currentConfig = CONTACT_TYPES.find(type => type.path === activeType) || CONTACT_TYPES[0];

    // Determine which Modal Component to render based on the active tab
    const CurrentModalComponent = currentConfig.modal;

    const handleFormSubmit = (data) => {
        console.log(`Submitting new ${data.type} contact data:`, data);
        setIsModalOpen(false); // Close modal after processing
        // In a real application, you would now refresh the list data here.
    };

    return (
        <div className="space-y-6">
            
            {/* 1. Master Header and Global Actions */}
            <header className="pb-4 border-b border-gray-300">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 font-sans">
                            Contacts Management
                        </h1>
                        <p className="text-gray-600 font-sans">
                            Manage your business contacts across different categories
                        </p>
                    </div>

                    {/* Action Buttons Group (Matches standard CRM UI) */}
                    <div className="flex space-x-3">
                        <button className="flex items-center bg-gray-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-gray-800 transition"><LayoutList size={18} className="mr-2" /> Template</button>
                        <button className="flex items-center bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-orange-600 transition"><Upload size={18} className="mr-2" /> Import</button>
                        <button className="flex items-center bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:bg-green-700 transition"><Download size={18} className="mr-2" /> Export</button>
                        
                        {/* 🎯 DYNAMIC ADD BUTTON: NOW A BUTTON THAT TRIGGERS MODAL */}
                        <button
                            onClick={() => setIsModalOpen(true)} // <-- TRIGGERS THE MODAL
                            className="flex items-center bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:bg-indigo-700 transition"
                        >
                            <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation Area (Renders the Tabs) */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                <nav className="flex space-x-6">
                    {CONTACT_TYPES.map((type) => (
                        <Link
                            key={type.path}
                            to={type.path} // Link to the sub-route (e.g., "client", "developer")
                            className={`
                                py-2 px-3 text-base font-semibold transition-colors duration-150 relative
                                ${activeType === type.path
                                    ? 'text-indigo-600 border-b-2 border-indigo-600' // Active Tab Style
                                    : 'text-gray-600 hover:text-indigo-500' // Inactive Tab Style
                                }
                            `}
                        >
                            {type.label}
                            <span className="ml-1 text-gray-500 font-normal">
                                {type.count}
                            </span>
                        </Link>
                    ))}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area */}
            <Outlet />
            
            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleFormSubmit}
                    // Pass context to the form
                    contactType={activeType} 
                />
            )}
            
        </div>
    );
};

export default ContactsMasterPage;