import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, AlertCircle, User } from 'lucide-react';
import { mockPendingActions } from '../services/mockData';
import MoreInfoModal from '../components/MoreInfoModal';

const PendingActionsPage = () => {
  const [actions, setActions] = useState(mockPendingActions);
  const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

  const handleApprove = (action) => {
    if (confirm(`Approve ${action.action_type} for ${action.entity_name}?`)) {
      setActions(actions.map(a => a.id === action.id ? {...a, status: 'Approved'} : a));
      alert(`Action approved successfully!`);
    }
  };

  const handleReject = (action) => {
    if (confirm(`Reject ${action.action_type} for ${action.entity_name}?`)) {
      setActions(actions.map(a => a.id === action.id ? {...a, status: 'Rejected'} : a));
      alert(`Action rejected!`);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      Approved: 'bg-green-100 text-green-700 border-green-200',
      Rejected: 'bg-red-100 text-red-700 border-red-200'
    };
    return (
      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${styles[status] || styles.Pending}`}>
        {status}
      </span>
    );
  };

  const getActionIcon = (type) => {
    return type === 'UPDATE' ? <AlertCircle className="text-blue-500" size={20} /> : <XCircle className="text-red-500" size={20} />;
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-orange-600 to-red-600 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Pending Actions</h1>
            <p className="text-orange-100 text-sm sm:text-base">Review and approve employee requests</p>
          </div>
          <div className="bg-white bg-opacity-20 p-3 sm:p-4 rounded-xl">
            <Clock size={32} className="sm:w-10 sm:h-10" />
          </div>
        </div>
        <div className="mt-4 sm:mt-6 flex flex-wrap gap-4">
          <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
            <p className="text-xs sm:text-sm text-orange-100">Total</p>
            <p className="text-xl sm:text-2xl font-bold">{actions.length}</p>
          </div>
          <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
            <p className="text-xs sm:text-sm text-orange-100">Pending</p>
            <p className="text-xl sm:text-2xl font-bold">{actions.filter(a => a.status === 'Pending').length}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4">
        {actions.map((action, index) => (
          <motion.div key={action.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="bg-white p-4 sm:p-6 rounded-xl border-2 border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 sm:gap-4 flex-1">
                <div className="flex-shrink-0 mt-1">{getActionIcon(action.action_type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded ${action.action_type === 'UPDATE' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                      {action.action_type}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold bg-gray-100 text-gray-700 rounded">{action.entity_type}</span>
                    {getStatusBadge(action.status)}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 break-words">{action.entity_name}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 mb-2 break-words">{action.changes}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><User size={14} />{action.requested_by}</span>
                    <span>{action.requested_on}</span>
                    <span className="font-medium text-indigo-600">Approver: {action.approver}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-row sm:flex-col gap-2 justify-end sm:justify-start">
                <button onClick={() => setInfoModal({ isOpen: true, data: action })} className="flex-1 sm:flex-initial flex items-center justify-center bg-gray-100 text-gray-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-200 transition text-sm font-medium">
                  Details
                </button>
                {action.status === 'Pending' && (
                  <>
                    <button onClick={() => handleApprove(action)} className="flex-1 sm:flex-initial flex items-center justify-center bg-green-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium shadow-md">
                      <CheckCircle size={16} className="mr-1.5" />Approve
                    </button>
                    <button onClick={() => handleReject(action)} className="flex-1 sm:flex-initial flex items-center justify-center bg-red-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium shadow-md">
                      <XCircle size={16} className="mr-1.5" />Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        {actions.length === 0 && (
          <div className="bg-white p-12 rounded-xl border-2 border-dashed border-gray-300 text-center">
            <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
            <p className="text-gray-600">No pending actions to review at this time.</p>
          </div>
        )}
      </div>

      <MoreInfoModal isOpen={infoModal.isOpen} onClose={() => setInfoModal({ isOpen: false, data: null })} data={infoModal.data} title="Pending Action Details" />
    </div>
  );
};

export default PendingActionsPage;
