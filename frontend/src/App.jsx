import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// --- LAYOUTS ---
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// --- PUBLIC PAGES ---
import LoginPage from './pages/Auth/LoginPage';

// --- CORE VIEWS ---
import MainDashboard from './pages/Dashboard/MainDashboard';
import UsersPage from './pages/UsersPage';
import EditUserPage from './pages/EditUserPage';
import UserProfilePage from './pages/UserProfilePage';
import PendingActionsPage from './pages/PendingActions';

// --- LEADS SUB-PAGES ---
import LeadsMasterPage from './pages/Leads/LeadsMasterPage';
import AllLeadsPage from './pages/Leads/AllLeadsPage';
import NewLeadPage from './pages/Leads/NewLeadPage'; 
import EditLeadPage from './pages/Leads/EditLeadPage'; 

// --- LANDS SUB-PAGES ---
import LandsMasterPage from './pages/Lands/LandsMasterPage';
import AllLandsPage from './pages/Lands/AllLandsPage';
import NewLandPage from './pages/Lands/NewLandPage';
import EditLandPage from './pages/Lands/EditLandPage';


// --- DEVELOPERS SUB-PAGES ---
import DevelopersMasterPage from './pages/Developers/DevelopersMasterPage';
import CorporateDevelopersPage from './pages/Developers/CorporateDevelopersPage';
import CoworkingDevelopersPage from './pages/Developers/CoworkingDevelopersPage';
import WarehouseDevelopersPage from './pages/Developers/WarehouseDevelopersPage';
import MallDevelopersPage from './pages/Developers/MallDevelopersPage';
import EditCorporateDeveloperPage from './pages/Developers/EditCorporateDeveloperPage';
import EditCoworkingDeveloperPage from './pages/Developers/EditCoworkingDeveloperPage';
import EditWarehouseDeveloperPage from './pages/Developers/EditWarehouseDeveloperPage';
import EditMallDeveloperPage from './pages/Developers/EditMallDeveloperPage';

// --- INVENTORY SUB-PAGES ---
import InventoryMasterPage from './pages/Inventory/InventoryMasterPage';
import CorporateInventoryPage from './pages/Inventory/CorporateInventoryPage';
import ManagedOfficesInventoryPage from './pages/Inventory/ManagedOfficesInventoryPage';
import WarehouseInventoryPage from './pages/Inventory/WarehouseInventoryPage';
import RetailMallInventoryPage from './pages/Inventory/RetailMallInventoryPage';
import EditCorporateInventoryPage from './pages/Inventory/EditCorporateInventoryPage';
import EditManagedOfficesInventoryPage from './pages/Inventory/EditManagedOfficesInventoryPage';
import EditWarehouseInventoryPage from './pages/Inventory/EditWarehouseInventoryPage';
import EditRetailMallInventoryPage from './pages/Inventory/EditRetailMallInventoryPage';


// --- PROJECTS SUB-PAGES ---
import ProjectsMasterPage from './pages/Projects/ProjectsMasterPage';
import CorporateProjectsPage from './pages/Projects/CorporateProjectsPage';
import CoworkingProjectsPage from './pages/Projects/CoworkingProjectsPage';
import WarehouseProjectsPage from './pages/Projects/WarehouseProjectsPage';
import RetailMallProjectsPage from './pages/Projects/RetailMallProjectsPage';
import EditCorporateProjectPage from './pages/Projects/EditCorporateProjectPage';
import EditCoworkingProjectPage from './pages/Projects/EditCoworkingProjectPage';
import EditWarehouseProjectPage from './pages/Projects/EditWarehouseProjectPage';
import EditRetailMallProjectPage from './pages/Projects/EditRetailMallProjectPage';


// --- CONTACT SUB-PAGES & MASTER LAYOUT ---
import ContactsMasterPage from './pages/Contacts/ContactsMasterPage';
import ClientContactsPage from './pages/Contacts/ClientContactsPage';
import DeveloperContactsPage from './pages/Contacts/DeveloperContactsPage';
import IndividualOwnerContactsPage from './pages/Contacts/IndividualOwnerContactsPage';
import BrokerContactsPage from './pages/Contacts/BrokerContactsPage';
import OthersContactsPage from './pages/Contacts/OthersContactsPage';
// --- NEW CONTACT EDIT IMPORTS ---
import EditClientContactPage from './pages/Contacts/EditClientContactPage';
import EditDeveloperContactPage from './pages/Contacts/EditDeveloperContactPage';
import EditIndividualOwnerContactPage from './pages/Contacts/EditIndividualOwnerContactPage';
import EditBrokerContactPage from './pages/Contacts/EditBrokerContactPage';
import EditOthersContactPage from './pages/Contacts/EditOthersContactPage';
// --- END NEW CONTACT EDIT IMPORTS ---

// --- IMPORT/EXPORT HUB ---
import ImportExportHub from './pages/ImportExportHub';


// --- PROTECTED ROUTE WRAPPER (UNCHANGED) ---
const ProtectedRoute = ({ children, requiredRole }) => {
    const isAuthenticated = !!localStorage.getItem('userToken');
    const userRole = localStorage.getItem('userRole');

    if (!isAuthenticated) {
        localStorage.removeItem('userRole');
        return <Navigate to="/login" replace />;
    }

    const accessLevels = {
        'guest': 0,
        'employee': 1,
        'admin': 2
    };

    const userLevel = accessLevels[userRole] || 0;
    const requiredLevel = accessLevels[requiredRole] || 0;

    if (userLevel >= requiredLevel) {
        return children;
    } else {
        return <Navigate to="/dashboard" replace />;
    }
};
// -----------------------------------------

function App() {
    return (
        <Router>
            <Routes>

                {/* ======================= 1. PUBLIC ROUTES ======================= */}
                <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />

                {/* ======================= 2. PROTECTED ROUTES ======================= */}

                {/* --- EMPLOYEE + ADMIN ACCESSIBLE ROUTES (min: employee) --- */}
                <Route element={<ProtectedRoute requiredRole="employee"><MainLayout /></ProtectedRoute>}>
                    
                    {/* Core */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} /> {/* Redirect root to dashboard */}
                    <Route path="/dashboard" element={<MainDashboard />} />
                    <Route path="/user-profile" element={<UserProfilePage />} />
                    <Route path="/pending-actions" element={<PendingActionsPage />} />
                    
                    {/* Lands */}
                    <Route path="/lands" element={<LandsMasterPage />}>
                        <Route index element={<Navigate to="all" replace />} />
                        <Route path="all" element={<AllLandsPage />} />
                        <Route path="new" element={<NewLandPage />} /> 
                        <Route path="edit/:id" element={<EditLandPage />} />
                    </Route>

                    {/* Leads */}
                    <Route path="/leads" element={<LeadsMasterPage />}>
                        <Route index element={<Navigate to="all" replace />} />
                        <Route path="all" element={<AllLeadsPage />} />
                        <Route path="new" element={<NewLeadPage />} /> 
                        <Route path="edit/:id" element={<EditLeadPage />} />
                    </Route>

                    {/* Contacts (MASTER PAGE) */}
                    {/* CRITICAL FIX: Nesting the EDIT routes under the list routes (e.g., client/edit/:id) 
                       is the standard pattern for nested master/detail views. */}
                    <Route path="/contacts" element={<ContactsMasterPage />}>
                        <Route index element={<Navigate to="client" replace />} />
                        
                        {/* List Views and Nested Edit Routes */}
                        {/* Client Contacts */}
                        <Route path="client" element={<ClientContactsPage />} />
                        <Route path="client/edit/:id" element={<EditClientContactPage />} /> 
                        
                        {/* Developer Contacts */}
                        <Route path="developer" element={<DeveloperContactsPage />} />
                        <Route path="developer/edit/:id" element={<EditDeveloperContactPage />} />
                        
                        {/* Individual Owner Contacts */}
                        <Route path="individual-owner" element={<IndividualOwnerContactsPage />} />
                        <Route path="individual-owner/edit/:id" element={<EditIndividualOwnerContactPage />} />
                        
                        {/* Broker Contacts */}
                        <Route path="broker" element={<BrokerContactsPage />} />
                        <Route path="broker/edit/:id" element={<EditBrokerContactPage />} />
                        
                        {/* Others Contacts */}
                        <Route path="others" element={<OthersContactsPage />} />
                        <Route path="others/edit/:id" element={<EditOthersContactPage />} />

                    </Route>
                    {/* End Contacts Routes */}

                    {/* Developers */}
                    <Route path="/developers" element={<DevelopersMasterPage />}>
                        <Route index element={<Navigate to="corporate" replace />} />
                        <Route path="corporate" element={<CorporateDevelopersPage />} />
                        <Route path="coworking" element={<CoworkingDevelopersPage />} />
                        <Route path="warehouse" element={<WarehouseDevelopersPage />} />
                        <Route path="mall" element={<MallDevelopersPage />} />
                        <Route path="edit-corporate/:id" element={<EditCorporateDeveloperPage />} />
                        <Route path="edit-coworking/:id" element={<EditCoworkingDeveloperPage />} />
                        <Route path="edit-warehouse/:id" element={<EditWarehouseDeveloperPage />} />
                        <Route path="edit-mall/:id" element={<EditMallDeveloperPage />} />
                    </Route>

                    {/* Inventory */}
                    <Route path="/inventory" element={<InventoryMasterPage />}>
                        <Route index element={<Navigate to="corporate" replace />} />
                        <Route path="corporate" element={<CorporateInventoryPage />} />
                        <Route path="managed-offices" element={<ManagedOfficesInventoryPage />} />
                        <Route path="warehouses" element={<WarehouseInventoryPage />} />
                        <Route path="retail" element={<RetailMallInventoryPage />} />
                        <Route path="edit-corporate/:id" element={<EditCorporateInventoryPage />} />
                        <Route path="edit-managed-offices/:id" element={<EditManagedOfficesInventoryPage />} />
                        <Route path="edit-warehouse/:id" element={<EditWarehouseInventoryPage />} />
                        <Route path="edit-retail/:id" element={<EditRetailMallInventoryPage />} />
                    </Route>

                    {/* Projects */}
                    <Route path="/projects" element={<ProjectsMasterPage />}>
                        <Route index element={<Navigate to="corporate" replace />} />
                        <Route path="corporate" element={<CorporateProjectsPage />} />
                        <Route path="coworking" element={<CoworkingProjectsPage />} />
                        <Route path="warehouses" element={<WarehouseProjectsPage />} />
                        <Route path="retail" element={<RetailMallProjectsPage />} />
                        <Route path="edit-corporate/:id" element={<EditCorporateProjectPage />} />
                        <Route path="edit-coworking/:id" element={<EditCoworkingProjectPage />} />
                        <Route path="edit-warehouse/:id" element={<EditWarehouseProjectPage />} />
                        <Route path="edit-retail/:id" element={<EditRetailMallProjectPage />} />
                    </Route>
                </Route>

                {/* --- ADMIN ONLY ROUTES (min: admin) --- */}
                <Route element={<ProtectedRoute requiredRole="admin"><MainLayout /></ProtectedRoute>}>
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/users/edit/:id" element={<EditUserPage />} />
                    <Route path="/import-export" element={<ImportExportHub />} />
                </Route>

                {/* ======================= 3. FALLBACK/REDIRECTS ======================= */}
                {/* The root path "/" redirect is moved inside the ProtectedRoute to ensure 
                   unauthenticated users land on /login. */}
                <Route path="*" element={
                    <div className='flex items-center justify-center h-screen'>
                        <h1 className='text-2xl font-semibold text-gray-700'>404 | Page Not Found</h1>
                    </div>
                } />

            </Routes>
        </Router>
    );
}

export default App;