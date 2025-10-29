import React, { useState, useEffect } from 'react';
import { X, HardHat, Package, MapPin, DollarSign, User, Phone, FileText } from 'lucide-react'; 

/**
 * A simple helper component to render key-value pairs
 */
const DetailItem = ({ label, value }) => {
    // Cleans up camelCase for display (e.g., 'contactNo' becomes 'Contact No')
    const cleanedLabel = label.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    return (
        <div className="py-2 px-3 border-b border-gray-100 last:border-b-0">
            <dt className="text-sm font-medium text-gray-500">{cleanedLabel}</dt>
            <dd className="text-md font-semibold text-gray-900">{value}</dd>
        </div>
    );
};

/**
 * The Main Component: MoreInfoModal
 * Displays full details of a list entry (Lead, Land, etc.) in a centered modal popup.
 */
const MoreInfoModal = ({ isOpen, itemId, itemType, onClose }) => {
    const [detailData, setDetailData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // --- Helper to get icon and title based on type ---
    const getEntityInfo = (type) => {
        switch (type) {
            case 'Lead': return { title: 'Lead Prospect Details', icon: Phone, color: 'bg-green-600' };
            case 'Project': return { title: 'Project Details', icon: HardHat, color: 'bg-indigo-600' };
            case 'Inventory': return { title: 'Inventory Item Details', icon: Package, color: 'bg-red-600' };
            case 'Land': return { title: 'Land Parcel Details', icon: MapPin, color: 'bg-blue-600' };
            case 'Developer': return { title: 'Developer Details', icon: Code, color: 'bg-purple-600' };
            default: return { title: 'Entry Details', icon: User, color: 'bg-gray-600' };
        }
    };

    // --- Simulate Data Fetching ---
    useEffect(() => {
        if (isOpen && itemId && itemType) {
            setIsLoading(true);
            const info = getEntityInfo(itemType);
            
            // --- Simulate Fetching Full Entry Data ---
            setTimeout(() => {
                setDetailData({
                    // Placeholder data mimicking a full database record
                    id: itemId,
                    entityType: itemType,
                    name: `Acme Corp ${itemType} #${itemId}`,
                    grade: 'A+',
                    status: 'Active',
                    contactPerson: 'John Smith',
                    email: 'john.smith@example.com',
                    value: itemType === 'Project' ? '$5.2 Million' : 'N/A',
                    city: 'Mumbai',
                    dateCreated: '2025-09-01',
                    special_note: `This is a high-value ${itemType} record requiring immediate attention.`,
                });
                setIsLoading(false);
            }, 500);
        } else if (!isOpen) {
             setDetailData(null); // Clear data when closed
        }
    }, [isOpen, itemId, itemType]);


    if (!isOpen) {
        return null;
    }

    const { title, icon: Icon, color } = getEntityInfo(itemType);
    const dataKeys = detailData ? Object.keys(detailData).filter(key => key !== 'id' && key !== 'entityType' && key !== 'special_note') : [];


    return (
        // Modal Overlay (Full screen, centered)
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            
            {/* Modal Panel */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col transform transition-all duration-300">
                
                {/* Modal Header */}
                <div className={`flex-shrink-0 ${color} p-4 text-white flex justify-between items-center rounded-t-xl`}>
                    <h2 className="text-xl font-bold flex items-center">
                        <Icon size={24} className="mr-3" /> {title}
                    </h2>
                    <button onClick={onClose} className="text-white hover:text-red-300 transition" aria-label="Close Details">
                        <X size={24} />
                    </button>
                </div>

                {/* Modal Body (Scrollable Content) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    
                    {isLoading ? (
                        <div className="text-center py-10">
                            <h3 className="text-gray-500">Loading details for {itemType} #{itemId}...</h3>
                        </div>
                    ) : (
                        <>
                            {/* --- Main Summary --- */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <h3 className="text-xl font-extrabold text-slate-800">{detailData.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">Status: **{detailData.status}** | ID: {detailData.id}</p>
                            </div>

                            {/* --- Key Attributes Grid --- */}
                            <div className="space-y-1 divide-y divide-gray-100 border border-gray-200 rounded-lg shadow-sm">
                                <h4 className="p-3 text-lg font-semibold text-indigo-600 bg-gray-50 rounded-t-lg">Full Record Attributes</h4>
                                {dataKeys.map(key => (
                                    <DetailItem key={key} label={key} value={detailData[key]} />
                                ))}
                            </div>
                            
                            {/* --- Special Notes --- */}
                            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                <h4 className="text-lg font-semibold text-yellow-800 flex items-center">
                                    <FileText size={18} className="mr-2" /> Special Notes
                                </h4>
                                <p className="text-sm text-gray-700 mt-2">{detailData.special_note}</p>
                            </div>
                            
                        </>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex-shrink-0 p-4 border-t bg-gray-50 flex justify-end">
                    <button onClick={onClose} className="bg-white text-gray-700 border border-gray-300 font-bold py-2.5 px-6 rounded-lg shadow-md hover:bg-gray-100 transition">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MoreInfoModal;