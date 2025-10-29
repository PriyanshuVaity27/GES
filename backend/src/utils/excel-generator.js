import ExcelJS from 'exceljs'; // <-- CHANGED

/**
 * Generates an Excel workbook buffer from a JSON array of data.
 * @param {Array<Object>} data - Array of database objects.
 * @param {Array<string>} headers - Array of keys to use as headers (in desired order).
* @returns {Promise<Buffer>} The Excel workbook buffer.
 */
// --- CHANGED: Added 'export' ---
export const generateExcelBuffer = async (data, headers) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Exported Data');

    // 1. Define Columns/Headers
    worksheet.columns = headers.map(key => ({
        header: key.replace(/_/g, ' ').toUpperCase(), // Format header for display
        key: key,
        width: 20
    }));

    // 2. Add Rows
    data.forEach(item => {
        // Filter the item to only include the keys defined in headers
        const rowData = {};
        headers.forEach(key => {
            rowData[key] = item[key];
        });
        worksheet.addRow(rowData);
    });
    
    // 3. Generate Buffer
    return await workbook.xlsx.writeBuffer();
};

// module.exports = { generateExcelBuffer }; // <-- REMOVED