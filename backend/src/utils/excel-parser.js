import ExcelJS from 'exceljs'; // <-- CHANGED
import fs from 'fs'; // <-- CHANGED

/**
 * Parses an Excel file (Workbook) into an array of JSON objects.
 * Assumes the first row contains headers (keys).
 * @param {string} filePath - Path to the uploaded Excel file.
 * @returns {Promise<Array<Object>>} Array of records.
 */
// --- CHANGED: Added 'export' ---
export const parseExcelFile = async (filePath) => {
    const workbook = new ExcelJS.Workbook();
    const records = [];

    try {
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.getWorksheet(1); // Assume data is in the first sheet
        
        if (!worksheet) return records;

        const [headerRow, ...dataRows] = worksheet.getRows();
        const headers = headerRow.values.map(h => {
            // Normalize headers (trim, lowercase, remove spaces) for consistency
            return (h || '').toString().trim().toLowerCase().replace(/\s/g, '_');
       }).filter(h => h); // Remove any empty/null headers

        // Iterate over data rows
        dataRows.forEach(row => {
            const record = {};
            row.values.forEach((value, index) => {
                const header = headers[index - 1]; // -1 because row.values is 1-indexed
                if (header) {
                    // Convert cell value to string/number as needed, default to string
                    record[header] = (value && value.result) ? value.result : value;
                }
            });
            // Only add the record if it has meaningful data (check against required fields later)
            if (Object.keys(record).length > 0) {
                records.push(record);
           }
        });

    } catch (error) {
        console.error('Excel parsing failed:', error);
        throw new Error('Failed to process the uploaded Excel file.');
    } finally {
        // IMPORTANT: Clean up the temporary uploaded file
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }

    return records;
};

// module.exports = { parseExcelFile }; // <-- REMOVED