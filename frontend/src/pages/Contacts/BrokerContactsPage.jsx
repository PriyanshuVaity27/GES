// client/src/pages/Contacts/BrokerContactsPage.jsx (MODIFIED)

// ... (imports and fetching logic remain the same) ...

const BrokerContactsPage = () => {
    const navigate = useNavigate(); 
    // ... (state and fetching functions remain the same) ...

    // --- CRITICAL FIX: Implement Edit using nested navigation ---
    const handleEdit = (rowToEdit) => {
        // Navigate to: /contacts/broker/edit/:id
        navigate(`/contacts/broker/edit/${rowToEdit._id}`); // Target the Broker edit page
    };

    // ... (handleDelete, filtering, and columns remain the same) ...

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
            
            {/* ... (Header/Toolbar Area remains the same) ... */}

            {/* Data Table */}
            <DataTable
                data={filteredContacts}
                columns={columns}
                rowKey="_id"
                onEdit={handleEdit} // Calls the fixed navigate function
                onDelete={(row) => handleDelete(row._id, `${row.first_name} ${row.last_name}`)}
            />

            {/* ... (Details Modal remains the same) ... */}
        </motion.div>
    );
};

export default BrokerContactsPage;