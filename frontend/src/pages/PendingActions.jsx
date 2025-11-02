import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, AlertCircle, User, Loader } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

// --- IMPORT REQUIRED COMPONENTS ---
import MoreInfoModal from '../components/MoreInfoModal';

// API Endpoints
const API_BASE_URL = 'http://localhost:5000/api/pending-actions'; 

const PendingActionsPage = () => {
    // We assume the parent Outlet is providing { refreshKey, triggerRefresh }
    const outletContext = useOutletContext() || {};
    // Use triggerRefresh to update the UI globally after an action is processed
    const { refreshKey, triggerRefresh } = outletContext;

    const [actions, setActions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });
    const [error, setError] = useState(null);

    // --- Fetch Pending Actions ---
    const fetchPendingActions = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('userToken');
            
            // API Call: GET /api/pending-actions (Filtered by RBAC on the backend)
            const response = await fetch(API_BASE_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to fetch pending actions.');
            }
            
            const data = await response.json();
            // Assuming the backend only returns PENDING status based on the service logic
            setActions(data); 

        } catch (error) {
            console.error("Error fetching pending actions:", error);
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // --- Data Fetch Effect ---
    useEffect(() => {
        fetchPendingActions(); 
    }, [fetchPendingActions, refreshKey]); 

    // --- Handle Action (Approve/Reject) ---
    const handleAction = async (action, status) => {
        const actionText = status === 'APPROVED' ? 'approve' : 'reject';
        if (!window.confirm(`Are you sure you want to ${actionText} the ${action.action_type} request for ${action.related_to} (${action.related_id})?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            const endpoint = `${API_BASE_URL}/${action._id}/${actionText.toLowerCase()}`;
            
            // API Call: POST /api/pending-actions/:id/approve or /reject
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || `Failed to ${actionText} action.`);
            }

            alert(`Success! ${result.message}`);
            
            // Refresh the list locally and globally
            fetchPendingActions();
            if (triggerRefresh) triggerRefresh(); // Notify other components (like listing pages) to re-fetch data

        } catch (error) {
            console.error(`Error processing action:`, error);
            alert(`Error: ${error.message}`);
        }
    };

    // --- Helper Functions (Updated to Violet/Indigo) ---
    const getStatusBadge = (status) => {
        const styles = {
            PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
            APPROVED: 'bg-green-100 text-green-700 border-green-200',
            REJECTED: 'bg-red-100 text-red-700 border-red-200'
        };
        const displayStatus = status || 'PENDING';
        return (
            <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${styles[displayStatus] || styles.PENDING}`}>
                {displayStatus}
            </span>
        );
    };

    const getActionIcon = (type) => {
        return type === 'UPDATE' ? <AlertCircle className="text-indigo-500" size={20} /> : <XCircle className="text-red-500" size={20} />;
    };
    
    // --- Render Logic ---

    // Show only the actual PENDING items (since the backend filter might not run perfectly in mock mode)
    const pendingActions = actions.filter(a => a.status === 'PENDING');

    if (isLoading) return <div className="p-6 text-center text-indigo-600"><Loader size={32} className="animate-spin mx-auto mb-4" /> Loading Pending Actions...</div>;
    
    if (error) return <div className="p-6 text-center text-red-600 border border-red-300 bg-red-50 rounded-xl">Error: {error}</div>;

    return (
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            
            {/* --- Header / Summary (Violet/Indigo) --- */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-indigo-700 to-purple-800 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Pending Actions</h1>
                        <p className="text-indigo-200 text-sm sm:text-base">Review and authorize employee data requests</p>
                    </div>
                    <div className="bg- bg-opacity-20 p-3 sm:p-4 rounded-xl">
                        <Clock size={32} className="sm:w-10 sm:h-10 text-white" />
                    </div>
                </div>
                <div className="mt-4 sm:mt-6 flex flex-wrap gap-4">
                    <div className="bg- bg-opacity-20 px-4 py-2 rounded-lg">
                        <p className="text-xs sm:text-sm text-blue-200">Total Requests</p>
                        <p className="text-xl sm:text-2xl font-bold">{actions.length}</p>
                    </div>
                    <div className="bg- bg-opacity-20 px-4 py-2 rounded-lg">
                        <p className="text-xs sm:text-sm text-indigo-200">Pending Review</p>
                        <p className="text-xl sm:text-2xl font-bold">{pendingActions.length}</p>
                    </div>
                </div>
            </motion.div>

            {/* --- Action Cards --- */}
            <div className="grid gap-4">
                {pendingActions.map((action, index) => (
                    <motion.div 
                        key={action._id} 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        transition={{ delay: index * 0.05 }} 
                        className="bg-white p-4 sm:p-6 rounded-xl border-2 border-gray-200 hover:border-indigo-500 hover:shadow-xl transition-all"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3 sm:gap-4 flex-1">
                                <div className="flex-shrink-0 mt-1">{getActionIcon(action.action_type)}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        {/* Action Type Badge */}
                                        <span className={`px-2.5 py-0.5 text-xs font-bold rounded ${action.action_type === 'UPDATE' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                                            {action.action_type}
                                        </span>
                                        {/* Entity Type Badge */}
                                        <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded">{action.related_to}</span>
                                        {/* Status Badge - Always PENDING here */}
                                        {getStatusBadge(action.status)}
                                    </div>
                                    {/* Entity Name/ID */}
                                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 break-words">
                                        ID: {action.related_id}
                                    </h3>
                                    {/* Requested Changes Summary */}
                                    <p className="text-xs sm:text-sm text-gray-600 mb-2 break-words italic">
                                        {action.action_type === 'UPDATE' ? 'Update Requested' : 'Deletion Requested'}
                                    </p>
                                    
                                    {/* Meta Info */}
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                                        <span className="flex items-center gap-1 font-semibold text-gray-700">
                                            <User size={14} />Requested by: {action.requestedBy.username}
                                        </span>
                                        <span>Date: {new Date(action.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons (Visible only for Pending) */}
                            <div className="flex flex-row sm:flex-col gap-3 justify-end sm:justify-start">
                                <button 
                                    onClick={() => setInfoModal({ isOpen: true, data: action })} 
                                    className="flex-1 sm:flex-initial flex items-center justify-center bg-gray-100 text-gray-700 px-3 sm:px-5 py-2 rounded-lg hover:bg-gray-200 transition text-sm font-medium border border-gray-300"
                                >
                                    Details
                                </button>
                                
                                <button 
                                    onClick={() => handleAction(action, 'APPROVED')} 
                                    className="flex-1 sm:flex-initial flex items-center justify-center bg-green-600 text-white px-3 sm:px-5 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium shadow-lg"
                                >
                                    <CheckCircle size={16} className="mr-1.5" />Approve
                                </button>
                                <button 
                                    onClick={() => handleAction(action, 'REJECTED')} 
                                    className="flex-1 sm:flex-initial flex items-center justify-center bg-red-600 text-white px-3 sm:px-5 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium shadow-lg"
                                >
                                    <XCircle size={16} className="mr-1.5" />Reject
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {pendingActions.length === 0 && (
                    <div className="bg-white p-12 rounded-xl border-2 border-dashed border-indigo-300 text-center">
                        <CheckCircle size={48} className="text-indigo-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
                        <p className="text-gray-600">No pending actions requiring your review.</p>
                    </div>
                )}
            </div>

            {/* Modal for Details */}
            <MoreInfoModal 
                isOpen={infoModal.isOpen} 
                onClose={() => setInfoModal({ isOpen: false, data: null })} 
                // Pass relevant fields from the action object to the modal
                data={infoModal.data ? {...infoModal.data, Changes: infoModal.data.requested_changes} : null} 
                title={`Pending Action: ${infoModal.data?.action_type}`} 
            />
        </div>
    );
};

export default PendingActionsPage;