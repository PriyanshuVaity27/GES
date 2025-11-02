import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation, useOutletContext } from 'react-router-dom';
import { Plus, Users as UsersIcon, Building, User, Briefcase, Users2 } from 'lucide-react'; 

// --- IMPORT MODALS ---
import ClientContactFormModal from '../../components/contacts/ClientContactFormModal';
import DeveloperContactFormModal from '../../components/contacts/DeveloperContactFormModal';
import IndividualOwnerContactFormModal from '../../components/contacts/IndividualOwnerContactFormModal';
import BrokerContactFormModal from '../../components/contacts/BrokerContactFormModal';
import OtherContactFormModal from '../../components/contacts/OtherContactFormModal';

// Base API URL for fetching counts
const API_BASE_URL = 'http://localhost:5000/api/contacts';

// Configuration with icons
// FIX: Ensure 'label' matches the exact string used in the backend 'type' field
const CONTACT_TYPES_CONFIG = [
    { label: "Client", path: "client", addButton: "Add Client", icon: UsersIcon, count: 0, modal: ClientContactFormModal },
    { label: "Developer", path: "developer", addButton: "Add Developer", icon: Building, count: 0, modal: DeveloperContactFormModal },
    { label: "Individual Owner", path: "individual-owner", addButton: "Add Owner", icon: User, count: 0, modal: IndividualOwnerContactFormModal }, // FIX: Use "Individual Owner" to match Mongoose enum string
    { label: "Broker", path: "broker", addButton: "Add Broker", icon: Briefcase, count: 0, modal: BrokerContactFormModal },
    { label: "Other", path: "others", addButton: "Add Others", icon: Users2, count: 0, modal: OtherContactFormModal }, // Match backend 'Other'
];

const ContactsMasterPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    // Use an internal copy of the config for state management
    const [contactTypes, setContactTypes] = useState(CONTACT_TYPES_CONFIG); 
    const location = useLocation();
    const [refreshKey, setRefreshKey] = useState(0); // State to trigger refresh

    // --- Function to Fetch Counts ---
    const fetchCounts = useCallback(async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) {
                 return; 
            }

            // Fetches ALL contacts (filtered by RBAC in service)
            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            
            if (!response.ok) {
                 console.error(`Failed to fetch contacts for counts. Status: ${response.status}`);
                 return; 
            }
            const allContacts = await response.json();
            
            if (!Array.isArray(allContacts)) {
                 console.error("Fetched data for counts is not an array:", allContacts);
                 return; 
            }

            // Update counts in state
            const updatedTypes = CONTACT_TYPES_CONFIG.map(typeConfig => {
                 // FIX: Check for contact.type (the Mongoose discriminator key)
                 const count = allContacts.filter(contact =>
                     contact && contact.type && 
                     contact.type === typeConfig.label 
                 ).length;
                 return { ...typeConfig, count: count };
            });
            setContactTypes(updatedTypes);

        } catch (error) {
             console.error("Error processing contact counts:", error);
             setContactTypes(CONTACT_TYPES_CONFIG.map(t => ({...t, count: 0})));
        }
    }, []); 


    // --- Fetch Counts on Mount and After Refresh ---
    useEffect(() => {
        fetchCounts();
    }, [fetchCounts, refreshKey]); 


    // Determine active type
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const contactsIndex = pathSegments.indexOf('contacts');
    // Default to 'client' if no specific type is in the URL (using path name)
    const activeType = pathSegments.length > contactsIndex + 1 ? pathSegments[contactsIndex + 1] : CONTACT_TYPES_CONFIG[0].path;


    // Find config for the active tab
    const currentConfig = contactTypes.find(type => type.path === activeType) || contactTypes[0];

    // Get the correct Modal component
    const CurrentModalComponent = currentConfig?.modal; 


    // --- Handle Successful Form Submission ---
    const handleFormSubmitSuccess = (newContactData) => {
        setIsModalOpen(false); // Close modal
        setRefreshKey(prevKey => prevKey + 1); // Trigger Refresh for counts and child list
    };

    return (
        <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">

            {/* 1. Master Header */}
            <header className="pb-4 mb-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-md">
                            <UsersIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 font-sans tracking-tight">
                                Contacts Management
                            </h1>
                            <p className="text-sm text-gray-500 font-sans mt-1">
                                Manage business contacts across different categories.
                            </p>
                        </div>
                    </div>
                    {/* Add Button */}
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        {/* Ensure currentConfig exists before accessing addButton */}
                        {currentConfig && (
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center justify-center w-full sm:w-auto bg-indigo-600 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                <Plus size={18} className="mr-2" />{currentConfig.addButton}
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* 2. Tab Navigation */}
            <div className="bg-white p-2 sm:p-3 rounded-lg shadow border border-gray-200 sticky top-[60px] z-10">
                <nav className="flex flex-wrap -mb-px"> 
                    {contactTypes.map((type) => {
                        const IconComponent = type.icon || UsersIcon; 
                        const isActive = activeType === type.path;
                        return (
                            <Link
                                key={type.path}
                                to={type.path}
                                className={`
                                    flex items-center py-3 px-3 sm:px-4 text-sm sm:text-base font-medium border-b-2 transition-colors duration-200 whitespace-nowrap mr-1 mb-1 sm:mr-2 sm:mb-0 rounded-t-md group
                                    ${isActive
                                        ? 'border-indigo-500 text-indigo-600 bg-indigo-50' 
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50' 
                                    }
                                `}
                            >
                                <IconComponent size={18} className={`mr-2 ${isActive ? 'text-indigo-500' : 'text-gray-400 group-hover:text-gray-500'}`} />
                                {/* Display Label - FIX: Handle "Individual Owner" presentation */}
                                {type.label}
                                {/* Display count badge */}
                                <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700 group-hover:bg-gray-300'}`}>
                                    {type.count}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* 3. Dynamic Content Area - Renders the specific contact list page */}
            <div className="mt-6">
                {/* Pass refreshKey down */}
                <Outlet context={{ refreshKey: refreshKey, fetchCounts: fetchCounts }} />
            </div>

            {/* 4. DYNAMIC MODAL RENDER */}
            {CurrentModalComponent && (
                <CurrentModalComponent
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmitSuccess={handleFormSubmitSuccess}
                />
            )}

        </div>
    );
};

export default ContactsMasterPage;