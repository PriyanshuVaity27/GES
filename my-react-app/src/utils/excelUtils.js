import * as XLSX from 'xlsx';

export const entitySchemas = {
  leads: {
    name: 'Leads',
    fields: [
      { key: 'inquiry_no', label: 'Inquiry No', example: 'INQ-00001' },
      { key: 'name', label: 'Name', example: 'John Smith' },
      { key: 'company', label: 'Company', example: 'Tech Solutions Inc' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0101' },
      { key: 'email', label: 'Email', example: 'john@example.com' },
      { key: 'requirement', label: 'Requirement', example: 'Corporate Office Space' },
      { key: 'location', label: 'Location', example: 'Downtown, NYC' },
      { key: 'budget', label: 'Budget', example: '$500,000' },
      { key: 'status', label: 'Status', example: 'Active' },
      { key: 'source', label: 'Source', example: 'Website' },
      { key: 'assigned_to', label: 'Assigned To', example: 'Sarah Johnson' }
    ]
  },
  contacts_client: {
    name: 'Client Contacts',
    fields: [
      { key: 'first_name', label: 'First Name', example: 'John' },
      { key: 'last_name', label: 'Last Name', example: 'Doe' },
      { key: 'designation', label: 'Designation', example: 'CEO' },
      { key: 'department', label: 'Department', example: 'Executive' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0101' },
      { key: 'alternate_no', label: 'Alternate No', example: '+1-555-0102' },
      { key: 'email', label: 'Email', example: 'john@company.com' },
      { key: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/johndoe' },
      { key: 'company_name', label: 'Company Name', example: 'Tech Corp' },
      { key: 'industry', label: 'Industry', example: 'Technology' },
      { key: 'city', label: 'City', example: 'New York' },
      { key: 'location', label: 'Location', example: 'Manhattan' }
    ]
  },
  contacts_developer: {
    name: 'Developer Contacts',
    fields: [
      { key: 'first_name', label: 'First Name', example: 'David' },
      { key: 'last_name', label: 'Last Name', example: 'Smith' },
      { key: 'designation', label: 'Designation', example: 'Project Manager' },
      { key: 'department', label: 'Department', example: 'Development' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0201' },
      { key: 'alternate_no', label: 'Alternate No', example: '+1-555-0202' },
      { key: 'email', label: 'Email', example: 'david@buildpro.com' },
      { key: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/davidsmith' },
      { key: 'company_name', label: 'Company Name', example: 'BuildPro Developers' },
      { key: 'industry', label: 'Industry', example: 'Real Estate Development' },
      { key: 'city', label: 'City', example: 'Austin' },
      { key: 'location', label: 'Location', example: 'Central Austin' }
    ]
  },
  contacts_individualOwner: {
    name: 'Individual Owner Contacts',
    fields: [
      { key: 'first_name', label: 'First Name', example: 'Linda' },
      { key: 'last_name', label: 'Last Name', example: 'Garcia' },
      { key: 'designation', label: 'Designation', example: 'Property Owner' },
      { key: 'department', label: 'Department', example: 'N/A' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0301' },
      { key: 'alternate_no', label: 'Alternate No', example: '+1-555-0302' },
      { key: 'email', label: 'Email', example: 'linda@email.com' },
      { key: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/linda' },
      { key: 'company_name', label: 'Company Name', example: 'Self-Owned' },
      { key: 'industry', label: 'Industry', example: 'Real Estate' },
      { key: 'city', label: 'City', example: 'Miami' },
      { key: 'location', label: 'Location', example: 'South Beach' }
    ]
  },
  contacts_broker: {
    name: 'Broker Contacts',
    fields: [
      { key: 'first_name', label: 'First Name', example: 'James' },
      { key: 'last_name', label: 'Last Name', example: 'Wilson' },
      { key: 'designation', label: 'Designation', example: 'Senior Broker' },
      { key: 'department', label: 'Department', example: 'Sales' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0401' },
      { key: 'alternate_no', label: 'Alternate No', example: '+1-555-0402' },
      { key: 'email', label: 'Email', example: 'james@realty.com' },
      { key: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/james' },
      { key: 'company_name', label: 'Company Name', example: 'Realty Hub' },
      { key: 'industry', label: 'Industry', example: 'Real Estate Brokerage' },
      { key: 'city', label: 'City', example: 'Los Angeles' },
      { key: 'location', label: 'Location', example: 'West LA' }
    ]
  },
  contacts_other: {
    name: 'Other Contacts',
    fields: [
      { key: 'first_name', label: 'First Name', example: 'Patricia' },
      { key: 'last_name', label: 'Last Name', example: 'Anderson' },
      { key: 'designation', label: 'Designation', example: 'Consultant' },
      { key: 'department', label: 'Department', example: 'Advisory' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-0501' },
      { key: 'alternate_no', label: 'Alternate No', example: '+1-555-0502' },
      { key: 'email', label: 'Email', example: 'patricia@consulting.com' },
      { key: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/patricia' },
      { key: 'company_name', label: 'Company Name', example: 'Advisory Services' },
      { key: 'industry', label: 'Industry', example: 'Consulting' },
      { key: 'city', label: 'City', example: 'Seattle' },
      { key: 'location', label: 'Location', example: 'Downtown Seattle' }
    ]
  },
  developers_corporate: {
    name: 'Corporate Developers',
    fields: [
      { key: 'company_name', label: 'Company Name', example: 'Metro Corp Developers' },
      { key: 'company_type', label: 'Company Type', example: 'DeveloperCorporate' },
      { key: 'total_projects', label: 'Total Projects', example: '15' },
      { key: 'ongoing_projects', label: 'Ongoing Projects', example: '5' },
      { key: 'contact_person', label: 'Contact Person', example: 'Alex Thompson' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-1001' },
      { key: 'email', label: 'Email', example: 'alex@metrocorp.com' },
      { key: 'city', label: 'City', example: 'New York' },
      { key: 'specialization', label: 'Specialization', example: 'Corporate Office Buildings' },
      { key: 'rating', label: 'Rating', example: '4.5' }
    ]
  },
  developers_coworking: {
    name: 'Coworking Developers',
    fields: [
      { key: 'company_name', label: 'Company Name', example: 'WorkSpace Innovations' },
      { key: 'company_type', label: 'Company Type', example: 'DeveloperCoworking' },
      { key: 'total_projects', label: 'Total Projects', example: '8' },
      { key: 'ongoing_projects', label: 'Ongoing Projects', example: '3' },
      { key: 'contact_person', label: 'Contact Person', example: 'Sarah Lee' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-1101' },
      { key: 'email', label: 'Email', example: 'sarah@workspace.com' },
      { key: 'city', label: 'City', example: 'San Francisco' },
      { key: 'specialization', label: 'Specialization', example: 'Modern Coworking Spaces' },
      { key: 'rating', label: 'Rating', example: '4.7' }
    ]
  },
  developers_warehouse: {
    name: 'Warehouse Developers',
    fields: [
      { key: 'company_name', label: 'Company Name', example: 'Logistics Developers Inc' },
      { key: 'company_type', label: 'Company Type', example: 'DeveloperWarehouse' },
      { key: 'total_projects', label: 'Total Projects', example: '12' },
      { key: 'ongoing_projects', label: 'Ongoing Projects', example: '4' },
      { key: 'contact_person', label: 'Contact Person', example: 'Tom Richards' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-1201' },
      { key: 'email', label: 'Email', example: 'tom@logisticsdev.com' },
      { key: 'city', label: 'City', example: 'Houston' },
      { key: 'specialization', label: 'Specialization', example: 'Industrial Warehouses' },
      { key: 'rating', label: 'Rating', example: '4.3' }
    ]
  },
  developers_mall: {
    name: 'Mall Developers',
    fields: [
      { key: 'company_name', label: 'Company Name', example: 'Retail Spaces Group' },
      { key: 'company_type', label: 'Company Type', example: 'DeveloperMall' },
      { key: 'total_projects', label: 'Total Projects', example: '6' },
      { key: 'ongoing_projects', label: 'Ongoing Projects', example: '2' },
      { key: 'contact_person', label: 'Contact Person', example: 'Emma Davis' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-1301' },
      { key: 'email', label: 'Email', example: 'emma@retailspaces.com' },
      { key: 'city', label: 'City', example: 'Miami' },
      { key: 'specialization', label: 'Specialization', example: 'Shopping Malls & Retail' },
      { key: 'rating', label: 'Rating', example: '4.6' }
    ]
  },
  projects_corporate: {
    name: 'Corporate Projects',
    fields: [
      { key: 'project_name', label: 'Project Name', example: 'Downtown Tower' },
      { key: 'project_type', label: 'Project Type', example: 'ProjectCorporateOffice' },
      { key: 'developer', label: 'Developer', example: 'Metro Developers' },
      { key: 'location', label: 'Location', example: 'Downtown NYC' },
      { key: 'total_floors', label: 'Total Floors', example: '25' },
      { key: 'total_sqft', label: 'Total Sqft', example: '500000' },
      { key: 'status', label: 'Status', example: 'Under Construction' },
      { key: 'completion_date', label: 'Completion Date', example: '2026-06-30' },
      { key: 'budget', label: 'Budget', example: '$150M' },
      { key: 'units_available', label: 'Units Available', example: '45' }
    ]
  },
  projects_coworking: {
    name: 'Coworking Projects',
    fields: [
      { key: 'project_name', label: 'Project Name', example: 'Innovation Hub' },
      { key: 'project_type', label: 'Project Type', example: 'ProjectCoworking' },
      { key: 'developer', label: 'Developer', example: 'WorkSpace Innovations' },
      { key: 'location', label: 'Location', example: 'SOMA, SF' },
      { key: 'total_floors', label: 'Total Floors', example: '5' },
      { key: 'total_sqft', label: 'Total Sqft', example: '50000' },
      { key: 'status', label: 'Status', example: 'Active' },
      { key: 'completion_date', label: 'Completion Date', example: '2025-12-31' },
      { key: 'budget', label: 'Budget', example: '$25M' },
      { key: 'units_available', label: 'Units Available', example: '120' }
    ]
  },
  projects_warehouse: {
    name: 'Warehouse Projects',
    fields: [
      { key: 'project_name', label: 'Project Name', example: 'Logistics Center' },
      { key: 'project_type', label: 'Project Type', example: 'ProjectWarehouse' },
      { key: 'developer', label: 'Developer', example: 'Logistics Developers' },
      { key: 'location', label: 'Location', example: 'Houston Port' },
      { key: 'total_floors', label: 'Total Floors', example: '2' },
      { key: 'total_sqft', label: 'Total Sqft', example: '200000' },
      { key: 'status', label: 'Status', example: 'Planning' },
      { key: 'completion_date', label: 'Completion Date', example: '2027-03-15' },
      { key: 'budget', label: 'Budget', example: '$80M' },
      { key: 'units_available', label: 'Units Available', example: '10' }
    ]
  },
  projects_retail: {
    name: 'Retail/Mall Projects',
    fields: [
      { key: 'project_name', label: 'Project Name', example: 'Shopping Plaza' },
      { key: 'project_type', label: 'Project Type', example: 'ProjectMall' },
      { key: 'developer', label: 'Developer', example: 'Retail Spaces Group' },
      { key: 'location', label: 'Location', example: 'South Beach' },
      { key: 'total_floors', label: 'Total Floors', example: '3' },
      { key: 'total_sqft', label: 'Total Sqft', example: '150000' },
      { key: 'status', label: 'Status', example: 'Under Construction' },
      { key: 'completion_date', label: 'Completion Date', example: '2026-09-30' },
      { key: 'budget', label: 'Budget', example: '$90M' },
      { key: 'units_available', label: 'Units Available', example: '75' }
    ]
  },
  inventory_corporate: {
    name: 'Corporate Inventory',
    fields: [
      { key: 'building_name', label: 'Building Name', example: 'Prime Corporate Center' },
      { key: 'inventory_type', label: 'Inventory Type', example: 'InventoryCorporateBuilding' },
      { key: 'location', label: 'Location', example: 'Financial District' },
      { key: 'total_floors', label: 'Total Floors', example: '30' },
      { key: 'available_units', label: 'Available Units', example: '12' },
      { key: 'sqft_per_unit', label: 'Sqft per Unit', example: '5000' },
      { key: 'price_per_sqft', label: 'Price per Sqft', example: '$85' },
      { key: 'amenities', label: 'Amenities', example: 'Parking, Gym, Cafeteria' },
      { key: 'contact_person', label: 'Contact Person', example: 'Mark Johnson' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-2001' }
    ]
  },
  inventory_managedOffices: {
    name: 'Managed Offices Inventory',
    fields: [
      { key: 'building_name', label: 'Building Name', example: 'Executive Suites' },
      { key: 'inventory_type', label: 'Inventory Type', example: 'InventoryManagedOffice' },
      { key: 'location', label: 'Location', example: 'Midtown' },
      { key: 'total_floors', label: 'Total Floors', example: '15' },
      { key: 'available_units', label: 'Available Units', example: '25' },
      { key: 'sqft_per_unit', label: 'Sqft per Unit', example: '1500' },
      { key: 'price_per_sqft', label: 'Price per Sqft', example: '$95' },
      { key: 'amenities', label: 'Amenities', example: 'Furnished, IT Support' },
      { key: 'contact_person', label: 'Contact Person', example: 'Lisa Chen' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-2101' }
    ]
  },
  inventory_warehouses: {
    name: 'Warehouse Inventory',
    fields: [
      { key: 'building_name', label: 'Building Name', example: 'Storage Hub' },
      { key: 'inventory_type', label: 'Inventory Type', example: 'InventoryWarehouse' },
      { key: 'location', label: 'Location', example: 'Jersey City' },
      { key: 'total_floors', label: 'Total Floors', example: '1' },
      { key: 'available_units', label: 'Available Units', example: '8' },
      { key: 'sqft_per_unit', label: 'Sqft per Unit', example: '25000' },
      { key: 'price_per_sqft', label: 'Price per Sqft', example: '$35' },
      { key: 'amenities', label: 'Amenities', example: 'Loading Docks, Security' },
      { key: 'contact_person', label: 'Contact Person', example: 'Kevin Brown' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-2201' }
    ]
  },
  inventory_retail: {
    name: 'Retail/Mall Inventory',
    fields: [
      { key: 'building_name', label: 'Building Name', example: 'Central Mall' },
      { key: 'inventory_type', label: 'Inventory Type', example: 'InventoryRetailMall' },
      { key: 'location', label: 'Location', example: 'Times Square' },
      { key: 'total_floors', label: 'Total Floors', example: '5' },
      { key: 'available_units', label: 'Available Units', example: '18' },
      { key: 'sqft_per_unit', label: 'Sqft per Unit', example: '2000' },
      { key: 'price_per_sqft', label: 'Price per Sqft', example: '$120' },
      { key: 'amenities', label: 'Amenities', example: 'High Traffic, Parking' },
      { key: 'contact_person', label: 'Contact Person', example: 'Rachel Green' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-2301' }
    ]
  },
  lands: {
    name: 'Lands',
    fields: [
      { key: 'land_id', label: 'Land ID', example: 'LAND-001' },
      { key: 'location', label: 'Location', example: 'Upstate NY' },
      { key: 'area_sqft', label: 'Area (Sqft)', example: '100000' },
      { key: 'price_per_sqft', label: 'Price per Sqft', example: '$45' },
      { key: 'total_price', label: 'Total Price', example: '$4.5M' },
      { key: 'zoning', label: 'Zoning', example: 'Commercial' },
      { key: 'owner_name', label: 'Owner Name', example: 'Green Estates' },
      { key: 'contact_no', label: 'Contact No', example: '+1-555-3001' },
      { key: 'status', label: 'Status', example: 'Available' },
      { key: 'description', label: 'Description', example: 'Prime commercial land' }
    ]
  }
};

export const generateExcelTemplate = (schemaKey) => {
  const schema = entitySchemas[schemaKey];
  if (!schema) {
    console.error(`Schema not found for: ${schemaKey}`);
    return;
  }

  const headers = schema.fields.map(field => field.label);
  const examples = schema.fields.map(field => field.example);

  const worksheet = XLSX.utils.aoa_to_sheet([headers, examples]);
  
  const range = XLSX.utils.decode_range(worksheet['!ref']);
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!worksheet[address]) continue;
    worksheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4F46E5" } },
      alignment: { horizontal: "center", vertical: "center" }
    };
  }

  const colWidths = schema.fields.map(field => ({ wch: Math.max(field.label.length, 15) }));
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, schema.name);

  return workbook;
};

export const downloadExcelTemplate = (schemaKey, filename) => {
  const workbook = generateExcelTemplate(schemaKey);
  if (workbook) {
    XLSX.writeFile(workbook, filename || `${schemaKey}_template.xlsx`);
  }
};

export const exportDataToExcel = (data, schemaKey, filename) => {
  const schema = entitySchemas[schemaKey];
  if (!schema || !data || data.length === 0) {
    console.error('Invalid schema or no data to export');
    return;
  }

  const headers = schema.fields.map(field => field.label);
  const dataRows = data.map(item => 
    schema.fields.map(field => item[field.key] || '')
  );

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);

  const range = XLSX.utils.decode_range(worksheet['!ref']);
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!worksheet[address]) continue;
    worksheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "10B981" } },
      alignment: { horizontal: "center", vertical: "center" }
    };
  }

  const colWidths = schema.fields.map(field => ({ wch: Math.max(field.label.length, 15) }));
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, schema.name);

  XLSX.writeFile(workbook, filename || `${schemaKey}_export_${Date.now()}.xlsx`);
};

export const parseExcelFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        if (jsonData.length < 2) {
          reject(new Error('File is empty or has no data rows'));
          return;
        }

        const headers = jsonData[0];
        const rows = jsonData.slice(1).filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
        
        const parsedData = rows.map(row => {
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = row[index] || '';
          });
          return obj;
        });

        resolve({ headers, data: parsedData, rowCount: parsedData.length });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};
