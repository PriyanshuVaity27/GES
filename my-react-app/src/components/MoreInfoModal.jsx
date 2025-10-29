import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info } from 'lucide-react';

const MoreInfoModal = ({ isOpen, onClose, data, title }) => {
  if (!data) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-2 sm:p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 sm:p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="bg-white bg-opacity-20 p-1.5 sm:p-2 rounded-lg">
                  <Info size={20} className="sm:w-6 sm:h-6" />
                </div>
                <h2 className="text-lg sm:text-2xl font-bold truncate">{title || 'Details'}</h2>
              </div>
              <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 p-1.5 sm:p-2 rounded-lg transition-all flex-shrink-0">
                <X size={20} className="sm:w-6 sm:h-6" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-140px)] sm:max-h-[calc(90vh-160px)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {Object.entries(data).map(([key, value]) => {
                  if (key === 'id') return null;
                  const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  return (
                    <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4 rounded-lg sm:rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{formattedKey}</p>
                      <p className="text-sm sm:text-base font-medium text-gray-800 break-words">{value || '—'}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="bg-gray-50 px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex justify-end">
              <button onClick={onClose} className="bg-indigo-600 text-white font-semibold py-2 sm:py-2.5 px-5 sm:px-6 rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg text-sm sm:text-base">
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MoreInfoModal;