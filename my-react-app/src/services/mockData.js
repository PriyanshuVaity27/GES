export const mockLeads = [
  {
    id: 1,
    inquiry_no: 'INQ-00001',
    name: 'John Smith',
    company: 'Tech Solutions Inc',
    contact_no: '+1-555-0101',
    email: 'john.smith@techsolutions.com',
    requirement: 'Corporate Office Space',
    location: 'Downtown, NYC',
    budget: '$500,000',
    status: 'Active',
    source: 'Website',
    assigned_to: 'Sarah Johnson',
    created_at: '2025-01-15'
  },
  {
    id: 2,
    inquiry_no: 'INQ-00002',
    name: 'Emily Davis',
    company: 'Retail Ventures LLC',
    contact_no: '+1-555-0102',
    email: 'emily.davis@retailventures.com',
    requirement: 'Retail Mall Space',
    location: 'Midtown, Chicago',
    budget: '$750,000',
    status: 'Follow-up',
    source: 'Referral',
    assigned_to: 'Michael Chen',
    created_at: '2025-01-20'
  }
];

export const mockContacts = {
  client: [
    {
      id: 1,
      first_name: 'Robert',
      last_name: 'Williams',
      designation: 'CEO',
      department: 'Executive',
      contact_no: '+1-555-0201',
      alternate_no: '+1-555-0202',
      email: 'robert.williams@globalcorp.com',
      linkedin: 'linkedin.com/in/robertwilliams',
      company_name: 'Global Corp',
      industry: 'Technology',
      city: 'San Francisco',
      location: 'Bay Area'
    },
    {
      id: 2,
      first_name: 'Jennifer',
      last_name: 'Brown',
      designation: 'CFO',
      department: 'Finance',
      contact_no: '+1-555-0203',
      alternate_no: '+1-555-0204',
      email: 'jennifer.brown@financeplus.com',
      linkedin: 'linkedin.com/in/jenniferbrown',
      company_name: 'Finance Plus',
      industry: 'Financial Services',
      city: 'New York',
      location: 'Manhattan'
    }
  ],
  developer: [
    {
      id: 1,
      first_name: 'David',
      last_name: 'Martinez',
      designation: 'Project Manager',
      department: 'Development',
      contact_no: '+1-555-0301',
      alternate_no: '+1-555-0302',
      email: 'david.martinez@buildpro.com',
      linkedin: 'linkedin.com/in/davidmartinez',
      company_name: 'BuildPro Developers',
      industry: 'Real Estate Development',
      city: 'Austin',
      location: 'Central Austin'
    }
  ],
  individualOwner: [
    {
      id: 1,
      first_name: 'Linda',
      last_name: 'Garcia',
      designation: 'Property Owner',
      department: 'N/A',
      contact_no: '+1-555-0401',
      alternate_no: '+1-555-0402',
      email: 'linda.garcia@email.com',
      linkedin: 'linkedin.com/in/lindagarcia',
      company_name: 'Self-Owned',
      industry: 'Real Estate',
      city: 'Miami',
      location: 'South Beach'
    }
  ],
  broker: [
    {
      id: 1,
      first_name: 'James',
      last_name: 'Wilson',
      designation: 'Senior Broker',
      department: 'Sales',
      contact_no: '+1-555-0501',
      alternate_no: '+1-555-0502',
      email: 'james.wilson@realtyhub.com',
      linkedin: 'linkedin.com/in/jameswilson',
      company_name: 'Realty Hub',
      industry: 'Real Estate Brokerage',
      city: 'Los Angeles',
      location: 'West LA'
    }
  ],
  other: [
    {
      id: 1,
      first_name: 'Patricia',
      last_name: 'Anderson',
      designation: 'Consultant',
      department: 'Advisory',
      contact_no: '+1-555-0601',
      alternate_no: '+1-555-0602',
      email: 'patricia.anderson@consulting.com',
      linkedin: 'linkedin.com/in/patriciaanderson',
      company_name: 'Advisory Services Ltd',
      industry: 'Consulting',
      city: 'Seattle',
      location: 'Downtown Seattle'
    }
  ]
};

export const mockDevelopers = {
  corporate: [
    {
      id: 1,
      company_name: 'Metro Corporate Developers',
      company_type: 'DeveloperCorporate',
      total_projects: 15,
      ongoing_projects: 5,
      contact_person: 'Alex Thompson',
      contact_no: '+1-555-1001',
      email: 'alex@metrocorp.com',
      city: 'New York',
      specialization: 'Corporate Office Buildings',
      rating: 4.5
    }
  ],
  coworking: [
    {
      id: 1,
      company_name: 'WorkSpace Innovations',
      company_type: 'DeveloperCoworking',
      total_projects: 8,
      ongoing_projects: 3,
      contact_person: 'Sarah Lee',
      contact_no: '+1-555-1101',
      email: 'sarah@workspace.com',
      city: 'San Francisco',
      specialization: 'Modern Coworking Spaces',
      rating: 4.7
    }
  ],
  warehouse: [
    {
      id: 1,
      company_name: 'Logistics Developers Inc',
      company_type: 'DeveloperWarehouse',
      total_projects: 12,
      ongoing_projects: 4,
      contact_person: 'Tom Richards',
      contact_no: '+1-555-1201',
      email: 'tom@logisticsdev.com',
      city: 'Houston',
      specialization: 'Industrial Warehouses',
      rating: 4.3
    }
  ],
  mall: [
    {
      id: 1,
      company_name: 'Retail Spaces Group',
      company_type: 'DeveloperMall',
      total_projects: 6,
      ongoing_projects: 2,
      contact_person: 'Emma Davis',
      contact_no: '+1-555-1301',
      email: 'emma@retailspaces.com',
      city: 'Miami',
      specialization: 'Shopping Malls & Retail',
      rating: 4.6
    }
  ]
};

export const mockProjects = {
  corporate: [
    {
      id: 1,
      project_name: 'Downtown Corporate Tower',
      project_type: 'ProjectCorporateOffice',
      developer: 'Metro Corporate Developers',
      location: 'Downtown NYC',
      total_floors: 25,
      total_sqft: 500000,
      status: 'Under Construction',
      completion_date: '2026-06-30',
      budget: '$150M',
      units_available: 45
    }
  ],
  coworking: [
    {
      id: 1,
      project_name: 'Innovation Hub Coworking',
      project_type: 'ProjectCoworking',
      developer: 'WorkSpace Innovations',
      location: 'SOMA, SF',
      total_floors: 5,
      total_sqft: 50000,
      status: 'Active',
      completion_date: '2025-12-31',
      budget: '$25M',
      units_available: 120
    }
  ],
  warehouse: [
    {
      id: 1,
      project_name: 'Port Side Logistics Center',
      project_type: 'ProjectWarehouse',
      developer: 'Logistics Developers Inc',
      location: 'Houston Port Area',
      total_floors: 2,
      total_sqft: 200000,
      status: 'Planning',
      completion_date: '2027-03-15',
      budget: '$80M',
      units_available: 10
    }
  ],
  retail: [
    {
      id: 1,
      project_name: 'Beachside Shopping Plaza',
      project_type: 'ProjectMall',
      developer: 'Retail Spaces Group',
      location: 'South Beach, Miami',
      total_floors: 3,
      total_sqft: 150000,
      status: 'Under Construction',
      completion_date: '2026-09-30',
      budget: '$90M',
      units_available: 75
    }
  ]
};

export const mockInventory = {
  corporate: [
    {
      id: 1,
      building_name: 'Prime Corporate Center',
      inventory_type: 'InventoryCorporateBuilding',
      location: 'Financial District, NYC',
      total_floors: 30,
      available_units: 12,
      sqft_per_unit: 5000,
      price_per_sqft: '$85',
      amenities: 'Parking, Gym, Cafeteria',
      contact_person: 'Mark Johnson',
      contact_no: '+1-555-2001'
    }
  ],
  managedOffices: [
    {
      id: 1,
      building_name: 'Executive Suites Plaza',
      inventory_type: 'InventoryManagedOffice',
      location: 'Midtown, Manhattan',
      total_floors: 15,
      available_units: 25,
      sqft_per_unit: 1500,
      price_per_sqft: '$95',
      amenities: 'Furnished, IT Support, Reception',
      contact_person: 'Lisa Chen',
      contact_no: '+1-555-2101'
    }
  ],
  warehouses: [
    {
      id: 1,
      building_name: 'Industrial Storage Hub',
      inventory_type: 'InventoryWarehouse',
      location: 'Jersey City',
      total_floors: 1,
      available_units: 8,
      sqft_per_unit: 25000,
      price_per_sqft: '$35',
      amenities: 'Loading Docks, 24/7 Access, Security',
      contact_person: 'Kevin Brown',
      contact_no: '+1-555-2201'
    }
  ],
  retail: [
    {
      id: 1,
      building_name: 'Central Mall Complex',
      inventory_type: 'InventoryRetailMall',
      location: 'Times Square, NYC',
      total_floors: 5,
      available_units: 18,
      sqft_per_unit: 2000,
      price_per_sqft: '$120',
      amenities: 'High Foot Traffic, Parking, Food Court',
      contact_person: 'Rachel Green',
      contact_no: '+1-555-2301'
    }
  ]
};

export const mockLands = [
  {
    id: 1,
    land_id: 'LAND-001',
    location: 'Upstate NY',
    area_sqft: 100000,
    price_per_sqft: '$45',
    total_price: '$4.5M',
    zoning: 'Commercial',
    owner_name: 'Green Estates',
    contact_no: '+1-555-3001',
    status: 'Available',
    description: 'Prime commercial land near highway'
  },
  {
    id: 2,
    land_id: 'LAND-002',
    location: 'Austin Suburbs',
    area_sqft: 75000,
    price_per_sqft: '$55',
    total_price: '$4.125M',
    zoning: 'Mixed-Use',
    owner_name: 'Texas Land Co',
    contact_no: '+1-555-3002',
    status: 'Under Negotiation',
    description: 'Ideal for residential/commercial development'
  }
];

export const mockPendingActions = [
  {
    id: 1,
    action_type: 'UPDATE',
    entity_type: 'Lead',
    entity_id: 'INQ-00001',
    entity_name: 'John Smith - Tech Solutions Inc',
    requested_by: 'Sarah Johnson',
    requested_on: '2025-10-25',
    changes: 'Update budget to $600,000',
    status: 'Pending',
    approver: 'Admin'
  },
  {
    id: 2,
    action_type: 'DELETE',
    entity_type: 'Contact',
    entity_id: 'CNT-00045',
    entity_name: 'Old Contact - Obsolete Company',
    requested_by: 'Michael Chen',
    requested_on: '2025-10-26',
    changes: 'Remove outdated contact',
    status: 'Pending',
    approver: 'Admin'
  }
];

export const getMockDataByType = (entityType, subType = null) => {
  switch (entityType) {
    case 'leads':
      return mockLeads;
    case 'contacts':
      return subType ? mockContacts[subType] || [] : mockContacts;
    case 'developers':
      return subType ? mockDevelopers[subType] || [] : mockDevelopers;
    case 'projects':
      return subType ? mockProjects[subType] || [] : mockProjects;
    case 'inventory':
      return subType ? mockInventory[subType] || [] : mockInventory;
    case 'lands':
      return mockLands;
    case 'pendingActions':
      return mockPendingActions;
    default:
      return [];
  }
};
