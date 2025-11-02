import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import ExcelToolbar from '../../components/ExcelToolbar'; 
import DataTable from '../../components/DataTable';
import MoreInfoModal from '../../components/MoreInfoModal';

const API_BASE_URL = 'http://localhost:5000/api/inventory'; 
const ENTITY_TYPE = 'InventoryCorporateBuilding'; 

const CorporateInventoryPage = () => {
    const outletContext = useOutletContext() || {};
    const { refreshKey, triggerMasterRefresh: triggerRefresh } = outletContext; 
    const navigate = useNavigate(); 

    const [searchTerm, setSearchTerm] = useState('');
    const [inventoryItems, setInventoryItems] = useState([]); 
    const [isLoading, setIsLoading] = useState(true); 
    const [infoModal, setInfoModal] = useState({ isOpen: false, data: null });

    const fetchCorporateInventory = useCallback(async () => {
        setIsLoading(true); 
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}?type=${ENTITY_TYPE}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to fetch corporate inventory.');
            }
            const data = await response.json();
            setInventoryItems(data);
        } catch (error) {
            console.error("Error fetching corporate inventory:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCorporateInventory(); 
    }, [fetchCorporateInventory, refreshKey]); 

    const handleImport = (importedData) => {
        console.log("Data to import:", importedData);
        alert(`Successfully parsed ${importedData.length} corporate inventory items!`);
        fetchCorporateInventory(); 
        if(triggerRefresh) triggerRefresh();
    };

    const handleDelete = async (itemId, itemName) => {
        if (!window.confirm(`Are you sure you want to delete inventory item: ${itemName}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/${itemId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok && response.status !== 202) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to delete item.');
            }
            const result = await response.json();
            alert(result.message); 
            fetchCorporateInventory(); 
            if(triggerRefresh) triggerRefresh();
        } catch (error) {
            console.error("Error deleting item:", error);
            alert("Error deleting item: " + error.message);
        }
    };

    const filteredItems = inventoryItems.filter(item =>
        (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.owner_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.status || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        { key: 'name', label: 'Item Name' },
        { key: 'city', label: 'City' },
        { key: 'saleable_area_sqft', label: 'Saleable Area (SqFt)' }, // Corrected key
        { key: 'rent_per_sqft', label: 'Rent/SqFt' },
        { key: 'floor', label: 'Floor' },
        { key: 'status', label: 'Listing Status' }, 
        { key: 'isPending', label: 'Admin Status', render: (row) => 
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.isPending ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                {row.isPending ? 'Pending Admin' : 'Active'}
            </span>
        },
    ];

    if (isLoading && inventoryItems.length === 0) return <div className="p-6 text-center">Loading corporate inventory items...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
            <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 sm:p-6 rounded-xl border border-green-200">
                <div className="mb-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-1 sm:mb-2">Corporate Building Inventory</h2>
                    <p className="text-xs sm:text-sm text-gray-600">Inventory items within corporate buildings ({ENTITY_TYPE})</p>
                </div>
                <ExcelToolbar
                    schemaKey="inventory_corporate" 
                    data={filteredItems} 
                    onImport={handleImport}
                    entityName="Corporate_Inventory"
                    entityType="Inventory" 
                />
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-2.5 sm:top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search inventory by name, city, or status..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left whitespace-nowrap px-3 py-2 bg-gray-50 rounded-lg">
                    {filteredItems.length} of {inventoryItems.length} items found
                </div>
            </div>
            {isLoading && inventoryItems.length > 0 && <div className="text-center p-4 text-gray-600">Refreshing list...</div>}
            <DataTable
                data={filteredItems}
                columns={columns}
                rowKey="_id" 
                onView={(row) => setInfoModal({ isOpen: true, data: row })}
                onEdit={(row) => navigate(`/inventory/edit-corporate/${row._id}`)} 
                onDelete={(row) => handleDelete(row._id, row.name)}
            />
            <MoreInfoModal
                isOpen={infoModal.isOpen}
                onClose={() => setInfoModal({ isOpen: false, data: null })}
                data={infoModal.data}
                title="Corporate Inventory Item Details"
            />
        </motion.div>
    );
};
  
export default CorporateInventoryPage;