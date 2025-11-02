import * as XLSX from 'xlsx';
// Import the schemas from the new file
import { entitySchemas } from './entitySchemas'; // <-- THIS LINE IS FIXED

/**
 * Gets the schema for a given key or throws an error if not found.
 */
const getSchema = (schemaKey) => {
  const schema = entitySchemas[schemaKey];
  if (!schema) {
    throw new Error(`Invalid schema key: ${schemaKey}. No schema found in entitySchemas.js.`);
  }
  return schema.columns;
};


/**
 * Downloads a template based on the schema.
 */
export const downloadExcelTemplate = (schemaKey, fileName) => {
  try {
    const schema = getSchema(schemaKey);
    const headers = schema.map(col => col.header);
    const example = schema.map(col => col.example);
    
    const ws = XLSX.utils.aoa_to_sheet([headers, example]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, fileName);
  } catch (error) {
    console.error(error);
    alert(`Template Download Failed: ${error.message}`);
  }
};

/**
 * Exports existing data based on the schema.
 */
export const exportDataToExcel = (data, schemaKey, fileName) => {
  try {
    const schema = getSchema(schemaKey);
    const headers = schema.map(col => col.header);
    
    // Map the array of objects to an array of arrays, in the correct order
    const excelData = data.map(row => {
      return schema.map(col => row[col.key]);
    });

    const ws = XLSX.utils.aoa_to_sheet([headers, ...excelData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, fileName);
  } catch (error) {
    console.error(error);
    alert(`Data Export Failed: ${error.message}`);
  }
};

/**
 * Parses an Excel file and maps columns back to schema keys.
 */
export const parseExcelFile = (file, schemaKey) => {
  return new Promise((resolve, reject) => {
    try {
      const schema = getSchema(schemaKey);
      
      // Create a reverse map for { "Parcel Name": "land_parcel_name" }
      const headerToKeyMap = schema.reduce((acc, col) => {
        acc[col.header] = col.key;
        return acc;
      }, {});
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target.result;
          const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Get headers from the file
          const fileHeaders = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0];
          
          // Validate headers
          for (const col of schema) {
            if (!fileHeaders.includes(col.header)) {
              throw new Error(`Template mismatch. Missing required column: "${col.header}"`);
            }
          }

          // Convert rows to JSON objects with the correct keys
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          const parsedData = jsonData.map(row => {
            const newObj = {};
            for (const header of fileHeaders) {
              const key = headerToKeyMap[header];
              if (key) {
                // Check for null/undefined and handle potential date objects
                const value = row[header];
                newObj[key] = (value === null || value === undefined) ? '' : value;
              }
            }
            return newObj;
          });

          resolve({ data: parsedData, rowCount: parsedData.length });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(new Error('Failed to read file.'));
      reader.readAsBinaryString(file);
    } catch (err) {
      reject(err);
    }
  });
};