/**
 * ==================================================================
 * THE SINGLE SOURCE OF TRUTH (MUST BE MAINTAINED)
 * ==================================================================
 *
 * This object defines the mapping between your database keys and Excel headers.
 * Every entity you want to import/export MUST be defined here.
 *
 * - displayName: The user-friendly name shown on the Import/Export Hub.
 * - columns: An array of all fields for that entity.
 * - key: The exact key in your database/object (e.g., 'land_parcel_name').
 * - header: The user-friendly name for the Excel column (e.g., 'Parcel Name').
 * - example: An example value used when generating the template.
 */
export const entitySchemas = {

  // --- LANDS ---
  lands: {
    displayName: 'Land Properties',
    columns: [
      { key: 'land_parcel_name', header: 'Parcel Name', example: 'Greenwood Plot A-1' },
      { key: 'zone', header: 'Zone', example: 'Commercial' },
      { key: 'city', header: 'City', example: 'Mumbai' },
      { key: 'location', header: 'Location', example: 'Andheri East' },
      { key: 'area', header: 'Area (in Sqm)', example: 1200.50 },
      { key: 'title', header: 'Title', example: 'Clear Title' },
      { key: 'road_width', header: 'Road Width', example: '60 ft' },
      { key: 'google_location', header: 'Google Location URL', example: 'https://maps.google.com/...' },
      { key: 'connectivity', header: 'Connectivity', example: 'Near highway' },
      { key: 'advantages', header: 'Advantages', example: 'Good for warehousing' },
    ],
  },

  // --- LEADS ---
  leads: {
    displayName: 'Leads',
    columns: [
      // Basic Information
      { key: 'inquiry_no', header: 'Inquiry No.', example: 'L-1001' },
      { key: 'inquiry_date', header: 'Inquiry Date (YYYY-MM-DD)', example: '2025-10-28' },
      { key: 'client_company', header: 'Client Company', example: 'Acme Corp' },
      
      // Contact Details
      { key: 'contact_person', header: 'Contact Person', example: 'Rohan Sharma' },
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'email', header: 'Email', example: 'rohan.sharma@acme.com' },
      { key: 'designation', header: 'Designation', example: 'Procurement Manager' },
      { key: 'department', header: 'Department', example: 'Operations' },
      { key: 'managed_by', header: 'Managed By', example: 'Admin'},
      
      // Property Requirements
      { key: 'type_of_space', header: 'Type of Space', example: 'Office' }, // Options: Office, Retail, Warehouse, Coworking, Industrial, Land, Other
      { key: 'space_requirement_sqft', header: 'Space Requirement (sqft)', example: 5000 },
      { key: 'transaction_type', header: 'Transaction Type', example: 'Lease' }, // Options: Lease, Sale, Both
      { key: 'budget_inr', header: 'Budget (INR)', example: 2500000 },
      { key: 'city', header: 'City', example: 'Mumbai' },
      { key: 'location_preference', header: 'Location Preference', example: 'BKC, Andheri East' },

      // Lead Management & Status
      
      { key: 'status', header: 'Status', example: 'New' }, // Options: New, In Progress, Qualified, Closed Won, Closed Lost
      { key: 'source', header: 'Lead Source', example: 'Website' },
      { key: 'first_contact_date', header: 'First Contact Date (YYYY-MM-DD)', example: '2025-10-29' },
      { key: 'last_contact_date', header: 'Last Contact Date (YYYY-MM-DD)', example: '2025-10-30' },
      { key: 'next_action_date', header: 'Next Action Date (YYYY-MM-DD)', example: '2025-11-05' },
      { key: 'next_action_plan', header: 'Next Action Plan', example: 'Send initial options list' },
      { key: 'options_shared', header: 'Options Shared (Yes/No)', example: 'No' },
      
      // Additional Information
      { key: 'remarks', header: 'Remarks', example: 'Client is also interested in Navi Mumbai if the price is right.' }
    ],
  },

  // --- CONTACTS (5 TYPES) ---
  contacts_client: {
    displayName: 'Client Contacts',
    columns: [
      // Contact Information
      { key: 'first_name', header: 'First Name', example: 'Priya' },
      { key: 'last_name', header: 'Last Name', example: 'Mehta' },
      { key: 'designation', header: 'Designation', example: 'Head of Procurement' },
      { key: 'department', header: 'Department', example: 'Operations' },
      { key: 'contact_no', header: 'Contact No.', example: '9876543210' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9876543211' },
      { key: 'email_id', header: 'Email ID', example: 'priya.mehta@clientcorp.com' },
      { key: 'linkedin_link', header: 'LinkedIn Link', example: 'httpsS://linkedin.com/in/priyamehta' },

      // Basic Information
      { key: 'company_name', header: 'Company Name', example: 'Client Corp International' },
      { key: 'industry', header: 'Industry', example: 'IT & Services' },

      // Location Details
      { key: 'city', header: 'City', example: 'Mumbai' },
      { key: 'location', header: 'Location', example: 'Bandra Kurla Complex (BKC)' }
    ],
  },
  contacts_developer: {
    displayName: 'Developer Contacts',
    columns: [
      // Contact Information
      { key: 'first_name', header: 'First Name', example: 'Vikram' },
      { key: 'last_name', header: 'Last Name', example: 'Singh' },
      { key: 'designation', header: 'Designation', example: 'Leasing Manager' },
      { key: 'department', header: 'Department', example: 'Sales & Leasing' },
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9123456788' },
      { key: 'email_id', header: 'Email ID', example: 'vikram.singh@developer.com' },
      { key: 'linkedin_link', header: 'LinkedIn Link', example: 'httpsS://linkedin.com/in/vikramsingh' },

      // Basic Information
      { key: 'developer_company_name', header: 'Developer Company Name', example: 'Global Tech Parks' },

      // Location Details
      { key: 'city', header: 'City', example: 'Bangalore' },
      { key: 'location', header: 'Location', example: 'Whitefield' }
    ],
  },
  contacts_individualOwner: {
    displayName: 'Individual Owner Contacts',
    columns: [
      // Contact Information
      { key: 'first_name', header: 'First Name', example: 'Rakesh' },
      { key: 'last_name', header: 'Last Name', example: 'Gupta' },
      { key: 'designation', header: 'Designation', example: 'Owner' },
      { key: 'department', header: 'Department', example: 'N/A' },
      { key: 'contact_no', header: 'Contact No.', example: '9988776655' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9988776654' },
      { key: 'email_id', header: 'Email ID', example: 'rakesh.gupta@email.com' },
      { key: 'linkedin_link', header: 'LinkedIn Link', example: 'httpsS://linkedin.com/in/rakeshgupta' },

      // Basic Information
      { key: 'owner_name_company', header: 'Owner Name / Company', example: 'Gupta Properties' },
      { key: 'property_type_industry', header: 'Property Type / Industry', example: 'Commercial Building' },

      // Location Details
      { key: 'city', header: 'City', example: 'Delhi' },
      { key: 'location_area', header: 'Location/Area', example: 'Connaught Place' }
    ],
  },
  contacts_broker: {
    displayName: 'Broker Contacts',
    columns: [
      // Contact Information
      { key: 'first_name', header: 'First Name', example: 'Anil' },
      { key: 'last_name', header: 'Last Name', example: 'Kumar' },
      { key: 'designation', header: 'Designation', example: 'Senior Consultant' },
      { key: 'department', header: 'Department', example: 'Office Leasing' },
      { key: 'contact_no', header: 'Contact No.', example: '9765432109' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9765432108' },
      { key: 'email_id', header: 'Email ID', example: 'anil.kumar@realty.com' },
      { key: 'linkedin_link', header: 'LinkedIn Link', example: 'httpsS://linkedin.com/in/anilkumar' },

      // Basic Information
      { key: 'broker_company_name', header: 'Broker Name / Company', example: 'AK Realty' },
      { key: 'broker_type', header: 'Broker Type', example: 'Corporate Office' }, // Options: Corporate Office, Retail, Warehouse, Land, Other

      // Location Details
      { key: 'city', header: 'City', example: 'Pune' },
      { key: 'location_area_covered', header: 'Location/Area Covered', example: 'Kharadi, Viman Nagar' }
    ],
  },
  contacts_other: {
    displayName: 'Other Contacts',
    columns: [
      // Contact Information
      { key: 'first_name', header: 'First Name', example: 'Sunil' },
      { key: 'last_name', header: 'Last Name', example: 'Verma' },
      { key: 'designation', header: 'Designation', example: 'Architect' },
      { key: 'department', header: 'Department', example: 'Design' },
      { key: 'contact_no', header: 'Contact No.', example: '9654321098' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9654321097' },
      { key: 'email_id', header: 'Email ID', example: 'sunil.verma@architects.com' },
      { key: 'linkedin_link', header: 'LinkedIn Link', example: 'httpsS://linkedin.com/in/sunilverma' },

      // Basic Information
      { key: 'company_name', header: 'Company/Name', example: 'Verma & Associates' },
      { key: 'industry_type', header: 'Industry/Type', example: 'Architecture & Planning' },

      // Location
      { key: 'city', header: 'City', example: 'Chennai' },
      { key: 'location_area', header: 'Location/Area', example: 'Nungambakkam' }
    ],
  },

  // --- DEVELOPERS (4 TYPES) ---
  developers_corporate: {
    displayName: 'Corporate Developers',
    columns: [
      // Common Information
      { key: 'name', header: 'Company Name', example: 'Global Tech Parks' },
      { key: 'grade', header: 'Grade', example: 'A+' }, // Options: A+, A, B, C, D
      { key: 'primary_contact_no', header: 'Primary Contact No.', example: '9876543210' },
      { key: 'email_id', header: 'Email ID', example: 'info@globaltech.com' },
      { key: 'website_link', header: 'Website Link', example: 'httpsS://globaltech.com' },
      { key: 'linkedin', header: 'LinkedIn Profile', example: 'httpsS://linkedin.com/company/globaltech' },
      { key: 'head_office_city', header: 'Head Office City', example: 'Mumbai' },
      { key: 'presence_city', header: 'Presence City (comma-separated)', example: 'Pune, Bangalore, Delhi' },
      
      // Corporate Specialization
      { key: 'no_of_buildings', header: 'No. of Buildings', example: 10 },
      { key: 'link_to_building_list', header: 'Link to Building List', example: 'httpsS://globaltech.com/buildings' },
      { key: 'contact_list_link', header: 'Contact List Link', example: 'httpsS://globaltech.com/contacts' }
    ],
  },
  developers_coworking: {
    displayName: 'Coworking Developers',
    columns: [
      // Common Information
      { key: 'name', header: 'Company Name', example: 'FlexiSpace Solutions' },
      { key: 'grade', header: 'Grade', example: 'A Grade' }, // Options: A Grade, B Grade
      { key: 'common_contact_name', header: 'Primary Contact Name', example: 'Sunita Patil' },
      { key: 'email_id', header: 'Email ID', example: 'sunita.patil@flexispace.com' },
      { key: 'head_office_city', header: 'Head Office City', example: 'Pune' },
      { key: 'presence_city', header: 'Presence City (comma-separated)', example: 'Mumbai, Bangalore' },
      { key: 'website_link', header: 'Website Link', example: 'httpsS://flexispace.com' },
      { key: 'linkedin', header: 'LinkedIn Profile', example: 'httpsS://linkedin.com/company/flexispace' },

      // Coworking Specialization
      { key: 'no_of_coworking_spaces', header: 'No. of Coworking Spaces', example: 12 },
      { key: 'link_to_coworking_list', header: 'Link to Coworking List', example: 'httpsS://flexispace.com/locations' }
    ],
  },
  developers_warehouse: {
    displayName: 'Warehouse Developers',
    columns: [
      // Common Information
      { key: 'name', header: 'Company Name', example: 'LogiCore Parks' },
      { key: 'grade', header: 'Grade', example: 'A Grade' }, // Options: A Grade, B Grade
      { key: 'common_contact_name', header: 'Primary Contact Name', example: 'Rajesh Kumar' },
      { key: 'email_id', header: 'Email ID', example: 'rajesh.kumar@logicore.com' },
      { key: 'head_office_city', header: 'Head Office City', example: 'Mumbai' },
      { key: 'presence_city', header: 'Presence City (comma-separated)', example: 'Bhiwandi, Chakan' },
      { key: 'website_link', header: 'Website Link', example: 'httpsS://logicore.com' },
      { key: 'linkedin', header: 'LinkedIn Profile', example: 'httpsS://linkedin.com/company/logicore' },

      // Warehouse Specialization
      { key: 'no_of_warehouses', header: 'No. of Warehouses', example: 8 },
      { key: 'link_to_warehouse_list', header: 'Link to Warehouse List', example: 'httpsS://logicore.com/parks' }
    ],
  },
  developers_mall: {
    displayName: 'Mall Developers',
    columns: [
      // Common Information
      { key: 'name', header: 'Company Name', example: 'Prestige Group Retail' },
      { key: 'grade', header: 'Grade', example: 'A Grade' }, // Options: A Grade, B Grade
      { key: 'common_contact_name', header: 'Primary Contact Name', example: 'Ananya Verma' },
      { key: 'email_id', header: 'Email ID', example: 'ananya.verma@prestige.com' },
      { key: 'head_office_city', header: 'Head Office City', example: 'Bangalore' },
      { key: 'presence_city', header: 'Presence City (comma-separated)', example: 'Chennai, Kochi, Mumbai' },
      { key: 'website_link', header: 'Website Link', example: 'httpsS://prestige-retail.com' },
      { key: 'linkedin', header: 'LinkedIn Profile', example: 'httpsS://linkedin.com/company/prestige-group' },

      // Mall Specialization
      { key: 'no_of_malls', header: 'No. of Malls', example: 5 },
      { key: 'link_to_mall_list', header: 'Link to Mall List', example: 'httpsS://prestige-retail.com/malls' }
    ],
  },

  // --- PROJECTS (4 TYPES) ---
  project_corporate: {
    displayName: 'Corporate Building Projects',
    columns: [
      // Basic Information
      { key: 'building_name', header: 'Corporate Building Name', example: 'Vertex Tower A' },
      { key: 'grade', header: 'Grade', example: 'Grade A+' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Developer / Owner', example: 'Global Tech Parks' },
      { key: 'status', header: 'Status', example: 'Active' }, // Options: Active, Inactive, Under Construction
      
      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9123456788' },
      { key: 'email', header: 'Email', example: 'leasing@vertex.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Pune' },
      { key: 'location', header: 'Location', example: 'Kharadi' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://maps.google.com/xyz...' },
      { key: 'landmarks', header: 'Landmarks', example: 'Near World Trade Center' },

      // Corporate Building Details
      { key: 'no_of_floors', header: 'No. of Floors', example: 14 },
      { key: 'floor_plate_size_sqft', header: 'Floor Plate Size (sqft)', example: 25000 },

      // Pricing & Additional Information
      { key: 'rent_per_sqft', header: 'Rent (per Sq.ft)', example: 90 },
      { key: 'cam_per_sqft', header: 'CAM (per Sq.ft)', example: 18 },
      { key: 'amenities', header: 'Amenities (comma-separated)', example: '100% Power Backup, Food Court, Gym, 24/7 Security' },
      { key: 'remark', header: 'Remark', example: 'LEED Gold Certified. 3 levels of parking.' }
    ],
  },
  project_coworking: {
    displayName: 'Coworking Projects',
    columns: [
      // Basic Information
      { key: 'space_name', header: 'Coworking Space Name', example: 'Innovate Hub' },
      { key: 'grade', header: 'Grade', example: 'Grade A+' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Developer / Owner', example: 'FlexiSpace Solutions' },
      { key: 'status', header: 'Status', example: 'Active' }, // Options: Active, Inactive, Under Construction

      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9123456788' },
      { key: 'email', header: 'Email', example: 'leasing@innovatehub.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Bangalore' },
      { key: 'location', header: 'Location', example: 'Koramangala' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/8...' },
      { key: 'landmarks', header: 'Landmarks', example: 'Near Forum Mall' },

      // Coworking Space Details
      { key: 'total_seats', header: 'No. of Seats', example: 300 },
      { key: 'available_seats', header: 'Availability of Seats', example: 50 },

      // Pricing Details
      { key: 'per_open_desk_cost', header: 'Per Open Desk Cost', example: 8000 },
      { key: 'per_dedicated_desk_cost', header: 'Per Dedicated Desk Cost', example: 12000 },
      { key: 'setup_fees', header: 'Setup Fees', example: 5000 },

      // Additional Information
      { key: 'amenities', header: 'Amenities (comma-separated)', example: 'High-speed WiFi, Coffee, Meeting Rooms, 24/7 Access' },
      { key: 'remark', header: 'Remark', example: 'Community events held weekly.' }
    ],
  },
  project_warehouse: {
    displayName: 'Warehouse Projects',
    columns: [
      // Basic Information
      { key: 'warehouse_name', header: 'Warehouse Name', example: 'LogiPark Bhiwandi' },
      { key: 'grade', header: 'Grade', example: 'Grade A' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Developer / Owner', example: 'IndoSpace' },
      { key: 'status', header: 'Status', example: 'Active' }, // Options: Active, Inactive, Under Construction
      
      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9123456788' },
      { key: 'email', header: 'Email', example: 'leasing@logipark.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Mumbai' },
      { key: 'location', header: 'Location', example: 'Bhiwandi' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/2...' },
      { key: 'landmarks', header: 'Landmarks', example: 'Near NH3' },

      // Warehouse Details
      { key: 'no_of_warehouses', header: 'No. of Warehouses', example: 4 },
      { key: 'warehouse_size_sqft', header: 'Warehouse Size (sqft)', example: 500000 },

      // Pricing & Additional Information
      { key: 'rent_per_sqft', header: 'Rent (per Sq.ft)', example: 22 },
      { key: 'cam_per_sqft', header: 'CAM (per Sq.ft)', example: 3 },
      { key: 'amenities', header: 'Amenities (comma-separated)', example: 'Fire Compliance, Dock Levelers, 24/7 Security, 40ft Clear Height' },
      { key: 'remark', header: 'Remark', example: 'Suitable for 3PL and e-commerce.' }
    ],
  },
  projects_retail: {
    displayName: 'Retail/Mall Projects',
    columns: [
      // Basic Information
      { key: 'retail_mall_name', header: 'Retail / Mall Name', example: 'Phoenix Marketcity' },
      { key: 'grade', header: 'Grade', example: 'Grade A+' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Developer / Owner', example: 'Phoenix Mills Ltd.' },
      { key: 'status', header: 'Status', example: 'Active' }, // Options: Active, Inactive, Under Construction
      
      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_no', header: 'Alternate No.', example: '9123456788' },
      { key: 'email', header: 'Email', example: 'leasing@phoenix.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Pune' },
      { key: 'location', header: 'Location', example: 'Viman Nagar' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/3...' },
      { key: 'landmarks', header: 'Landmarks', example: 'Near Pune Airport' },

      // Retail / Mall Details
      { key: 'total_area_sqft', header: 'Total Area (sqft)', example: 1200000 },
      { key: 'efficiency_percent', header: 'Efficiency (%)', example: 85 },
      { key: 'floor_plate_area_sqft', header: 'Floor Plate Area (sqft)', example: 150000 },

      // Pricing & Additional Information
      { key: 'rent_per_sqft', header: 'Rent (per Sq.ft)', example: 250 },
      { key: 'cam_per_sqft', header: 'CAM (per Sq.ft)', example: 45 },
      { key: 'amenities', header: 'Amenities (comma-separated)', example: 'Food Court, Multiplex, Anchor Stores, Ample Parking, 24/7 Security' },
      { key: 'remark', header: 'Remark', example: 'High footfall location with premium brand mix.' }
    ],
  },

  // --- INVENTORY (4 TYPES) ---
  inventory_corporate: {
    displayName: 'Corporate Building Inventory',
    columns: [
      // Basic Information
      { key: 'unit_name', header: 'Name', example: 'Unit 1201, Tower A' },
      { key: 'grade', header: 'Grade', example: 'Grade A+' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Corporate Developer / Owner Name', example: 'Global Tech Parks' },
      { key: 'status', header: 'Status', example: 'Available' }, // Options: Available, Occupied, Under Maintenance

      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_contact_no', header: 'Alternate Contact No.', example: '9123456788' },
      { key: 'email_id', header: 'Email ID', example: 'leasing@globaltech.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Pune' },
      { key: 'location', header: 'Location', example: 'Kharadi' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/4...' },

      // Property & Area Details
      { key: 'saleable_area_sqft', header: 'Saleable Area (sqft)', example: 10000 },
      { key: 'carpet_area_sqft', header: 'Carpet Area (sqft)', example: 7500 },
      { key: 'floor', header: 'Floor', example: '12' },
      { key: 'height_ft', header: 'Height', example: '12 ft' },
      { key: 'terrace', header: 'Terrace (Yes/No)', example: 'No' }, // Options: Yes, No
      { key: 'specification', header: 'Specification', example: 'Warm Shell' }, // E.g., Warm Shell, Fully Furnished, Bare Shell

      // Pricing & Agreement Details
      { key: 'rent_per_sqft', header: 'Rent Per Sqft', example: 95 },
      { key: 'cam_per_sqft', header: 'CAM Per Sqft', example: 18 },
      { key: 'agreement_period_months', header: 'Agreement Period (Months)', example: 36 },
      { key: 'lock_in_period_months', header: 'Lock-in Period (Months)', example: 12 },
      { key: 'no_of_car_parks', header: 'No. of Car Parks', example: 10 }
    ],
  },
  inventory_managedOffices: {
    displayName: 'Managed Offices Inventory',
    columns: [
      // Basic Information
      { key: 'unit_name', header: 'Name', example: 'Private Suite 4B' },
      { key: 'grade', header: 'Grade', example: 'Grade A' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Coworking Developer / Owner Name', example: 'FlexiSpace Solutions' },
      { key: 'status', header: 'Status', example: 'Available' }, // Options: Available, Occupied, Under Maintenance

      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_contact_no', header: 'Alternate Contact No.', example: '9123456788' },
      { key: 'email_id', header: 'Email ID', example: 'leasing@flexispace.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Bangalore' },
      { key: 'location', header: 'Location', example: 'Koramangala' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/5...' },

      // Property & Capacity Details
      { key: 'no_of_available_seats', header: 'No. of Available Seats', example: 50 },
      { key: 'floor', header: 'Floor', example: '4' },
      { key: 'terrace', header: 'Terrace (Yes/No)', example: 'No' }, // Options: Yes, No
      { key: 'type', header: 'Type', example: 'Private Cabin' }, // E.g., Private Cabin, Hot Desk, Dedicated Desk
      { key: 'specification', header: 'Specification', example: 'Fully Furnished, Premium Interior' },

      // Pricing & Agreement Details
      { key: 'cost_per_seat', header: 'Cost Per Seat', example: 18000 },
      { key: 'setup_fees', header: 'Setup Fees', example: 10000 },
      { key: 'agreement_period_months', header: 'Agreement Period (Months)', example: 12 },
      { key: 'lock_in_period_months', header: 'Lock-in Period (Months)', example: 6 },
      { key: 'no_of_car_parks', header: 'No. of Car Parks', example: 5 }
    ],
  },
  inventory_warehouses: {
    displayName: 'Warehouse Inventory',
    columns: [
      // Basic Information
      { key: 'unit_name', header: 'Name', example: 'Warehouse Unit A-3' },
      { key: 'grade', header: 'Grade', example: 'Grade A' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Warehouse Developer / Owner Name', example: 'LogiCore Parks' },
      { key: 'status', header: 'Status', example: 'Available' }, // Options: Available, Occupied, Under Maintenance

      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_contact_no', header: 'Alternate Contact No.', example: '9123456788' },
      { key: 'email_id', header: 'Email ID', example: 'leasing@logicore.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Mumbai' },
      { key: 'location', header: 'Location', example: 'Bhiwandi' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/6...' },

      // Property & Area Details
      { key: 'saleable_area_sqft', header: 'Saleable Area (sqft)', example: 50000 },
      { key: 'carpet_area_sqft', header: 'Carpet Area (sqft)', example: 48000 },
      { key: 'floor', header: 'Floor', example: 'Ground' },
      { key: 'type_of_flooring', header: 'Type of Flooring', example: 'FM2 Grade' },
      { key: 'flooring_load_size', header: 'Flooring Load/Size', example: '5 MT/sqm' },
      { key: 'side_height_ft', header: 'Side Height (ft)', example: 30 },
      { key: 'centre_height_ft', header: 'Centre Height (ft)', example: 35 },
      { key: 'canopy', header: 'Canopy (Yes/No)', example: 'Yes' }, // Options: Yes, No
      { key: 'fire_sprinklers', header: 'Fire Sprinklers (Yes/No)', example: 'Yes' }, // Options: Yes, No
      { key: 'terrace', header: 'Terrace (Yes/No)', example: 'No' }, // Options: Yes, No
      { key: 'type', header: 'Type', example: 'PEB Warehouse' }, // E.g., PEB, RCC, Godown
      { key: 'specification', header: 'Specification', example: 'Grade A, 6 dock doors' },

      // Pricing & Agreement Details
      { key: 'rent_per_sqft', header: 'Rent Per Sqft', example: 22 },
      { key: 'cam_per_sqft', header: 'CAM Per Sqft', example: 3 },
      { key: 'agreement_period_months', header: 'Agreement Period (Months)', example: 60 },
      { key: 'lock_in_period_months', header: 'Lock-in Period (Months)', example: 36 },
      { key: 'no_of_car_parks', header: 'No. of Car Parks', example: 4 }
    ],
  },
  inventory_retail: {
    displayName: 'Retail/Mall Inventory',
    columns: [
      // Basic Information
      { key: 'unit_name', header: 'Name', example: 'Shop G-15' },
      { key: 'grade', header: 'Grade', example: 'Grade A+' }, // Options: Grade A+, Grade A, Grade B
      { key: 'developer_owner', header: 'Developer / Owner Name', example: 'Phoenix Mills Ltd.' },
      { key: 'status', header: 'Status', example: 'Available' }, // Options: Available, Occupied, Under Maintenance

      // Contact Information
      { key: 'contact_no', header: 'Contact No.', example: '9123456789' },
      { key: 'alternate_contact_no', header: 'Alternate Contact No.', example: '9123456788' },
      { key: 'email_id', header: 'Email ID', example: 'leasing@phoenix.com' },

      // Location Details
      { key: 'city', header: 'City', example: 'Pune' },
      { key: 'location', header: 'Location', example: 'Viman Nagar' },
      { key: 'google_location_url', header: 'Google Location', example: 'httpsS://http://googleusercontent.com/maps.google.com/7...' },

      // Property & Area Details
      { key: 'saleable_area_sqft', header: 'Saleable Area (sqft)', example: 2500 },
      { key: 'carpet_area_sqft', header: 'Carpet Area (sqft)', example: 1800 },
      { key: 'floor', header: 'Floor', example: 'Ground' },
      { key: 'height_ft', header: 'Height', example: '14 ft' },
      { key: 'frontage_ft', header: 'Frontage', example: '30 ft' },
      { key: 'terrace', header: 'Terrace (Yes/No)', example: 'No' }, // Options: Yes, No
      { key: 'type', header: 'Type', example: 'Vanilla Shell' }, // E.g., Vanilla Shell, Anchor, Kiosk, Food Court
      { key: 'specification', header: 'Specification', example: 'High visibility, near main entrance' },

      // Pricing & Agreement Details
      { key: 'rent_per_sqft', header: 'Rent Per Sqft', example: 300 },
      { key: 'cam_per_sqft', header: 'CAM Per Sqft', example: 50 },
      { key: 'agreement_period_months', header: 'Agreement Period (Months)', example: 36 },
      { key: 'lock_in_period_months', header: 'Lock-in Period (Months)', example: 12 },
      { key: 'no_of_car_parks', header: 'No. of Car Parks', example: 1 }
    ],
  },
};