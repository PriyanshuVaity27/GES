import React, { useState } from 'react'; // <-- Import useState
import { motion } from 'framer-motion';
import { 
    Pencil, Trash2, PlusCircle, ListChecks, AlertCircle
} from 'lucide-react';
import PendingActionInfo from '../components/PendingActionInfo'; // <-- Import the new component

// --- UPDATED DATA ---
// Now includes a 'details' object with before/after data
const recentActivity = [
  { 
    id: 1, 
    type: 'update', 
    user: 'employee@example.com', 
    text: 'Contact "John Smith" was updated.', 
    icon: Pencil, 
    color: 'text-blue-500', 
    time: '2h ago',
    details: {
      entity: 'Contact',
      name: 'John Smith',
      before: { phone: '555-1234', email: 'john@old.com', status: 'Active' },
      after: { phone: '555-5678', email: 'john@new.com', status: 'Active' }
    }
  },
  { 
    id: 2, 
    type: 'delete', 
    user: 'jane.doe@example.com', 
    text: 'Lead "Old Project X" was deleted.', 
    icon: Trash2, 
    color: 'text-red-500', 
    time: '5h ago',
    details: {
      entity: 'Lead',
      name: 'Old Project X',
      deletedData: { source: 'Web', status: 'Cold', assignedTo: 'jane.doe', reason: 'Spam' }
    }
  },
  { 
    id: 3, 
    type: 'create', 
    user: 'admin@example.com', 
    text: 'New inventory "Penthouse A" was added.', 
    icon: PlusCircle, 
    color: 'text-green-500', 
    time: '1d ago',
    details: {
      entity: 'Inventory',
      name: 'Penthouse A',
      after: { price: '5,000,000', sqft: '3500', status: 'Available' }
    }
  },
];

// --- PAGE COMPONENT ---
const PendingActionsPage = () => {
  // --- State to manage which activity is selected ---
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Animation variants (unchanged)
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <>
      <motion.div 
          className="p-6 md:p-8 space-y-6 bg-slate-50 min-h-screen"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
      >
        {/* 1. Page Header (unchanged) */}
        <motion.header 
          variants={itemVariants} 
          className="pb-4 border-b border-gray-300"
        >
          <h1 className="text-3xl font-bold text-slate-900 font-sans">Employee Activity Log</h1>
          <p className="text-gray-600 font-sans mt-1">Review updates and deletions made by users.</p>
        </motion.header>

        {/* 2. Main Content - Activity List (unchanged) */}
        <motion.div 
          variants={itemVariants}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          {/* List Header (unchanged) */}
          <div className="flex justify-between items-center border-b pb-3 mb-4">
              <div className="flex items-center space-x-2">
                  <ListChecks size={24} className="text-indigo-600" />
                  <h2 className="text-2xl font-bold text-slate-800 font-sans">All Changes</h2>
              </div>
              <span className="text-sm font-medium text-gray-500">{recentActivity.length} Total</span>
          </div>

          {/* --- UPDATED Activity Log List --- */}
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              {recentActivity.length > 0 ? (
                  recentActivity.map(item => {
                  const Icon = item.icon;
                  return (
                      // This is now a button that sets the selected activity
                      <button 
                          key={item.id} 
                          onClick={() => setSelectedActivity(item)}
                          className="w-full flex items-start p-4 bg-gray-50 rounded-lg border border-gray-200 text-left hover:bg-gray-100 hover:shadow-sm transition-all duration-150 cursor-pointer"
                      >
                          <Icon size={20} className={`mr-4 flex-shrink-0 ${item.color} mt-1`} />
                          <div className="flex-1">
                              <p className="text-md text-slate-800 font-semibold">{item.text}</p>
                              <span className="text-sm text-gray-500">
                                  By: <strong className="font-medium">{item.user}</strong>
                              </span>
                          </div>
                          <span className="text-xs text-gray-400 font-medium ml-4 flex-shrink-0">{item.time}</span>
                      </button>
                  );
                  })
              ) : (
                  <motion.div variants={itemVariants} className="text-center py-10">
                      <AlertCircle size={40} className="text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500 font-medium">No activity to display.</p>
                  </motion.div>
              )}
          </div>
        </motion.div>
      </motion.div>

      {/* --- 3. Render the new slide-in panel --- */}
      <PendingActionInfo 
        isOpen={!!selectedActivity} 
        activity={selectedActivity} 
        onClose={() => setSelectedActivity(null)} 
      />
    </>
  );
};

export default PendingActionsPage;