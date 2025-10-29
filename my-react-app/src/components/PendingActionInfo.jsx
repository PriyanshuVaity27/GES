import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react'; 

/**
 * A simple helper component to render key-value pairs
 */
const DetailItem = ({ label, value }) => (
  <div className="py-2">
    <dt className="text-sm font-medium text-gray-500 capitalize">{label.replace(/([A-Z])/g, ' $1')}</dt>
    <dd className="text-md font-semibold text-gray-900">{value}</dd>
  </div>
);

/**
 * The Main Component: PendingActionInfo
 * This is the slide-in "drawer" panel.
 * @param {boolean} isOpen - Controls visibility.
 * @param {object} activity - The current activity data object.
 * @param {function} onClose - Handler to close the drawer.
 * @param {function} onApprove - Handler to execute approval logic (passed from parent).
 * @param {function} onReject - Handler to execute rejection logic (passed from parent).
 */
const PendingActionInfo = ({ isOpen, activity, onClose, onApprove, onReject }) => {
  if (!activity) return null;

  const { id, type, text, user, time, details = {} } = activity;
  const { entity, name, before = {}, after = {}, deletedData = {} } = details;

  // Animation for the backdrop
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  // Animation for the slide-in panel
  const panelVariants = {
    hidden: { x: '100%' },
    visible: { x: '0%', transition: { type: 'spring', stiffness: 300, damping: 30 } },
    exit: { x: '100%', transition: { duration: 0.2 } },
  };

  /**
   * Helper to compare 'before' and 'after' data and render the changes (for Updates)
   */
  const renderUpdateDetails = () => {
    const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);
    
    return Array.from(allKeys).map(key => {
      const beforeValue = before[key] || "N/A";
      const afterValue = after[key] || "N/A";
      const isChanged = beforeValue !== afterValue;

      return (
        <div key={key} className={`py-2 px-3 rounded-lg ${isChanged ? 'bg-yellow-50 border border-yellow-200' : ''}`}>
          <dt className="text-sm font-medium text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</dt>
          {isChanged ? (
            <>
              <dd className="text-md font-medium text-red-600 line-through">{beforeValue}</dd>
              <dd className="text-md font-medium text-green-700">{afterValue}</dd>
            </>
          ) : (
            <dd className="text-md text-gray-700">{afterValue}</dd>
          )}
        </div>
      );
    });
  };

  /**
   * Helper to render the data of a deleted item (for Deletions)
   */
  const renderDeleteDetails = () => {
    return Object.keys(deletedData).map(key => (
      <DetailItem key={key} label={key} value={deletedData[key]} />
    ));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 1. Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-40"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
          />

          {/* 2. Slide-in Panel */}
          <motion.div
            className="fixed top-0 right-0 h-full w-full max-w-lg bg-white shadow-2xl z-50"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex flex-col h-full">
              {/* Panel Header */}
              <div className="flex justify-between items-center p-4 border-b">
                <div className="flex items-center space-x-2">
                  {type === 'update' ? (
                    <Pencil size={20} className="text-blue-500" />
                  ) : (
                    <Trash2 size={20} className="text-red-500" />
                  )}
                  <h2 className="text-xl font-bold text-slate-800">Activity Details</h2>
                </div>
                <button
                  onClick={onClose}
                  className="text-slate-500 hover:text-red-600 p-1 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Panel Body (Scrollable) */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Summary Box */}
                <div className="p-4 bg-gray-50 rounded-lg border">
                  <h3 className="text-lg font-semibold text-gray-900">{text}</h3>
                  <p className="text-sm text-gray-600">
                    By: <strong className="font-medium">{user}</strong>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">{time}</p>
                </div>
                
                {/* Details Box */}
                <div>
                  <h3 className="text-md font-semibold text-gray-700 mb-2">
                    {type === 'update' ? 'Changes Requested' : 'Deletion Entry Info'}
                  </h3>
                  <dl className="space-y-2 divide-y divide-gray-100">
                    {/* Render Entity Name */}
                    {name && <DetailItem label={entity} value={name} />}

                    {/* Render specific changes */}
                    {type === 'update' ? renderUpdateDetails() : renderDeleteDetails()}
                  </dl>
                </div>
              </div>

              {/* --- ACTION FOOTER (Sticky) --- */}
              <div className="panel-footer flex-shrink-0 p-4 border-t bg-gray-50 flex justify-end space-x-3">
                
                {/* Reject Button (Danger) */}
                <button
                  // This button is clickable and triggers the rejection logic in the parent component
                  onClick={() => onReject(id, name, type)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold text-red-600 bg-white border border-red-300 hover:bg-red-50 transition-colors"
                >
                  <XCircle size={20} />
                  <span>Reject</span>
                </button>
                
                {/* Approve Button (Success) */}
                <button
                  // This button is clickable and triggers the approval logic in the parent component
                  onClick={() => onApprove(id, name, type)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-bold text-white bg-green-600 hover:bg-green-700 shadow-md transition-colors"
                >
                  <CheckCircle size={20} />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PendingActionInfo;