import React, { useState, useMemo, useEffect } from 'react'; // 1. FIX: Added useState and useEffect
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Briefcase, MapPin, Settings } from 'lucide-react';

const cleanKey = (key) => {
    // Converts snake_case to Title Case (e.g., first_name -> First Name)
    return key.replace(/_/g, ' ')
              .replace(/\b\w/g, l => l.toUpperCase());
};

const DetailRow = ({ label, value }) => {
    // Check if value is null, undefined, or an empty string/array/object before showing '—'
    const displayValue = Array.isArray(value) && value.length === 0 ? '—' :
                         (typeof value === 'object' && value !== null && Object.keys(value).length === 0) ? '—' :
                         (value === null || value === undefined || value === '') ? '—' :
                         value.toString();

    return (
        <div className="flex flex-col">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">{label}</p>
            <p className="text-sm font-medium text-gray-800 break-words leading-snug">
                {displayValue}
            </p>
        </div>
    );
};

// Map schema keys to groups for a cleaner display
const INFO_GROUPS = {
    contact: {
        title: "Contact Information",
        icon: User,
        fields: ['first_name', 'last_name', 'designation', 'department', 'contact_no', 'alternate_no', 'email', 'linkedin']
    },
    specifics: {
        title: "Business / Specifics",
        icon: Briefcase,
        // Common specific fields. Other non-categorized fields will also fall here.
        fields: [
            'company_name', 'industry', 'developer_company_name', 
            'owner_company_name', 'property_type_industry', 
            'broker_company_name', 'broker_type', 
            'generic_name_company', 'generic_industry_type'
        ].filter(Boolean)
    },
    location: {
        title: "Location Details",
        icon: MapPin,
        fields: ['city', 'location']
    },
    system: {
        title: "System & Workflow",
        icon: Settings,
        fields: ['contact_type', 'createdBy', 'ownerBossId', 'isPending', 'createdAt', 'updatedAt', 'id', '__v'] // Added system keys
    }
};

const MoreInfoModal = ({ isOpen, onClose, data, title }) => {
    const [activeTab, setActiveTab] = useState('contact');

    // Pre-process data into groups for easy rendering
    const groupedData = useMemo(() => {
        if (!data) return {};

        const groups = Object.keys(INFO_GROUPS).reduce((acc, key) => ({ ...acc, [key]: {} }), {});
        const allGroupedFields = new Set();

        // 1. Group fields explicitly listed in INFO_GROUPS
        Object.entries(INFO_GROUPS).forEach(([groupKey, groupDef]) => {
            groupDef.fields.forEach(fieldKey => {
                if (data.hasOwnProperty(fieldKey) && data[fieldKey] !== undefined && data[fieldKey] !== null && data[fieldKey] !== '') {
                    let value = data[fieldKey];
                    
                    // Format dates for system fields
                    if ((fieldKey === 'createdAt' || fieldKey === 'updatedAt') && groupKey === 'system') {
                         value = value ? new Date(value).toLocaleString() : 'N/A';
                    }
                    
                    groups[groupKey][fieldKey] = value;
                    allGroupedFields.add(fieldKey);
                }
            });
        });

        // 2. Catch all other data fields that were not explicitly grouped and put them in 'specifics'
        Object.keys(data).forEach(key => {
            if (!allGroupedFields.has(key)) {
                const value = data[key];
                // Exclude internal/empty fields from 'specifics' unless explicitly needed
                if (!key.startsWith('_') && key !== '__v' && key !== 'id' && value !== undefined && value !== null && value !== '') {
                    groups.specifics[key] = value;
                }
            }
        });

        // Ensure the specifics group is clean after filtering out other groups and exclusions
        groups.specifics = Object.fromEntries(
            Object.entries(groups.specifics).filter(([k, v]) => v !== undefined && v !== null && v !== '')
        );

        return groups;

    }, [data]);

    // Effect to handle dynamic active tab fallback
    useEffect(() => {
        if (isOpen) {
            // Get all tabs that actually have data
            const availableTabs = Object.keys(INFO_GROUPS).filter(tabKey => Object.keys(groupedData[tabKey] || {}).length > 0);
            
            // If the current activeTab is now empty, switch to the first available tab
            if (Object.keys(groupedData[activeTab] || {}).length === 0 && availableTabs.length > 0) {
                setActiveTab(availableTabs[0]);
            }
            // If no data is available for the current tab, but there are available tabs, set the first one
            else if (Object.keys(groupedData[activeTab] || {}).length === 0 && availableTabs.length > 0 && availableTabs[0] !== activeTab) {
                 setActiveTab(availableTabs[0]);
            }
        }
    }, [groupedData, activeTab, isOpen]);


    if (!data) return null;
    
    // Determine the tabs to show
    const visibleTabs = Object.entries(INFO_GROUPS).filter(([key]) => Object.keys(groupedData[key] || {}).length > 0);
    const currentTabTitle = INFO_GROUPS[activeTab]?.title || 'Information';
    const mainTitle = title || `${data.first_name || 'Record'} Details`;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-start pt-10 pb-10 sm:p-4 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ duration: 0.3 }}
                        className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden transform"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 sm:p-6 text-white flex justify-between items-center sticky top-0 z-20">
                            <div className="flex flex-col">
                                <h2 className="text-xl sm:text-2xl font-bold truncate">{mainTitle}</h2>
                                <p className="text-sm font-light opacity-80">{data.contact_type ? `Type: ${data.contact_type}` : 'No Type'}</p>
                            </div>
                            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-1.5 sm:p-2 rounded-lg transition-all flex-shrink-0">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Tabs Navigation */}
                        {visibleTabs.length > 1 && ( // Only show tabs if there's more than one with data
                            <div className="bg-gray-50 border-b border-gray-200 sticky top-[76px] sm:top-[88px] z-10">
                                <nav className="flex px-4 sm:px-6 space-x-2 sm:space-x-4 overflow-x-auto">
                                    {visibleTabs.map(([key, group]) => {
                                        const IconComponent = group.icon;
                                        const isActive = activeTab === key;
                                        
                                        return (
                                            <button
                                                key={key}
                                                onClick={() => setActiveTab(key)}
                                                className={`
                                                    flex items-center py-3 text-sm font-medium transition-colors duration-200 whitespace-nowrap
                                                    ${isActive
                                                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                                                        : 'text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300'
                                                    }
                                                `}
                                            >
                                                <IconComponent size={18} className="mr-2" />
                                                {group.title}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        )}
                        

                        {/* Content Area */}
                        <div className="p-4 sm:p-6 pb-20 overflow-y-auto max-h-[calc(95vh-140px)]">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">{currentTabTitle}</h3>
                            <AnimatePresence mode="wait">
                                {Object.entries(INFO_GROUPS).map(([key, group]) => {
                                    const tabData = groupedData[key];
                                    if (activeTab !== key || Object.keys(tabData || {}).length === 0) return null;

                                    return (
                                        <motion.div
                                            key={key}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="space-y-6"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                                {Object.entries(tabData).map(([fieldKey, value]) => (
                                                    <div key={fieldKey} className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                                        <DetailRow label={cleanKey(fieldKey)} value={value} />
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex justify-end sticky bottom-0 z-20">
                            <button onClick={onClose} className="bg-indigo-600 text-white font-semibold py-2 sm:py-2.5 px-6 rounded-lg hover:bg-indigo-700 transition-all shadow-md text-sm sm:text-base">
                                Done
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default MoreInfoModal;