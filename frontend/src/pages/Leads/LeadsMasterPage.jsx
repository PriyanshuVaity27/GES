import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Plus, Users as UsersIcon, LayoutList } from 'lucide-react'; 

const API_BASE_URL = 'http://localhost:5000/api/leads'; 

const LeadsMasterPage = () => {
    const [refreshKey, setRefreshKey] = useState(0); 
    const [totalLeadsCount, setTotalLeadsCount] = useState(0); 
    const location = useLocation();

    // Helper to trigger global refresh (passed to child/modal)
    const triggerRefresh = useCallback(() => {
        setRefreshKey(prevKey => prevKey + 1);
    }, []);

    // Fetch total count for the badge
    const fetchLeadCount = useCallback(async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(API_BASE_URL, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) return;
            const leads = await response.json();
            if (Array.isArray(leads)) {
                setTotalLeadsCount(leads.length);
            }
        } catch (e) {
            console.error("Failed to fetch lead count:", e);
        }
    }, []);

    useEffect(() => {
        fetchLeadCount();
    }, [fetchLeadCount, refreshKey]); 

    // Handle form success (triggered by NewLeadPage)
    const handleFormSubmitSuccess = () => {
        // Since NewLeadPage navigates away, we just need to ensure the list/count refreshes when the user returns.
        triggerRefresh(); 
    };

    // Configuration for lead types/tabs (using fetched count)
    const LEAD_TYPES = [
        { label: "All Leads", path: "all", addButton: "New Lead", icon: LayoutList, count: totalLeadsCount },
    ];

    const pathSegments = location.pathname.split('/').filter(Boolean);
    const activePathSegment = pathSegments.pop();
    const activeType = (activePathSegment !== 'new' && activePathSegment !== 'edit') ? activePathSegment : 'all'; // Ignore 'new' or 'edit' when determining active tab
    const currentConfig = LEAD_TYPES.find(type => type.path === activeType) || LEAD_TYPES[0];

    return (
        <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
            
            {/* 1. MASTER HEADER (Aesthetic Block) */}
            <header className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-2xl text-white shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo bg-opacity-20 rounded-xl shadow-md">
                             <UsersIcon className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Leads Management</h1>
                            <p className="text-indigo-200 mt-1">Track and manage all potential clients and prospects.</p>
                        </div>
                    </div>

                    {/* NEW LEAD BUTTON: Navigates to dedicated creation page */}
                    <Link
                        to="new" // Assuming the route path is /leads/new
                        className="flex items-center justify-center bg-green-500 text-white font-bold py-2.5 px-6 rounded-lg shadow-lg hover:bg-green-600 transition duration-150"
                    >
                        <Plus size={18} className="mr-2" /> {currentConfig.addButton}
                    </Link>
                </div>
            </header>

            {/* 2. TAB NAVIGATION AREA (Aesthetic Tabs with Count) */}
            <div className="bg-white p-2 rounded-xl shadow border border-gray-200">
                <nav className="flex space-x-6">
                    {LEAD_TYPES.map((type) => {
                        const isActive = activeType === type.path;
                        return (
                            <Link
                                key={type.path}
                                to={type.path}
                                className={`
                                    flex items-center py-3 px-3 sm:px-4 text-base font-semibold border-b-2 transition-colors duration-200 relative
                                    ${isActive
                                        ? 'text-indigo-600 border-indigo-600 bg-indigo-50' // Active style
                                        : 'text-gray-600 hover:text-indigo-600 hover:border-gray-300 hover:bg-gray-50' // Inactive style
                                    }
                                `}
                            >
                                <LayoutList size={18} className={`mr-2 ${isActive ? 'text-indigo-500' : 'text-gray-400'}`} />
                                {type.label}
                                {/* Lead Count Badge */}
                                <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                                    {type.count}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
            
            {/* 3. Dynamic Content Area */}
            {/* Pass context to AllLeadsPage, NewLeadPage, and EditLeadPage */}
            <Outlet context={{ refreshKey: refreshKey, triggerMasterRefresh: triggerRefresh }} />
            
        </div>
    );
};
 
export default LeadsMasterPage;