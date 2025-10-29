import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// --- LAYOUTS ---
// Changed extensions to .jsx
import MainLayout from './layouts/MainLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';

// --- PUBLIC PAGES ---
// Changed extension to .jsx
import LoginPage from './pages/Auth/LoginPage.jsx';

// --- CORE VIEWS (Importing all necessary pages) ---
// Changed extensions to .jsx
import MainDashboard from './pages/Dashboard/MainDashboard.jsx';
import UsersPage from './pages/UsersPage.jsx';
import EditUserPage from './pages/EditUserPage.jsx';
import UserProfilePage from './pages/UserProfilePage.jsx';
import PendingActionsPage from './pages/PendingActions.jsx';

// --- LEADS SUB-PAGES ---
// Changed extensions to .jsx
import LeadsMasterPage from './pages/Leads/LeadsMasterPage.jsx';
import AllLeadsPage from './pages/Leads/AllLeadsPage.jsx';
// Import EditLeadPage if you created it
// import EditLeadPage from './pages/Leads/EditLeadPage.jsx';

// --- LANDS SUB-PAGES ---
// Changed extensions to .jsx
import LandsMasterPage from './pages/Lands/LandsMasterPage.jsx';
import AllLandsPage from './pages/Lands/AllLandsPage.jsx';

// --- DEVELOPERS SUB-PAGES ---
// Changed extensions to .jsx
import DevelopersMasterPage from './pages/Developers/DevelopersMasterPage.jsx';
import CorporateDevelopersPage from './pages/Developers/CorporateDevelopersPage.jsx';
import CoworkingDevelopersPage from './pages/Developers/CoworkingDevelopersPage.jsx';
import WarehouseDevelopersPage from './pages/Developers/WarehouseDevelopersPage.jsx';
import MallDevelopersPage from './pages/Developers/MallDevelopersPage.jsx';

// --- INVENTORY SUB-PAGES ---
// Changed extensions to .jsx
import InventoryMasterPage from './pages/Inventory/InventoryMasterPage.jsx';
import CorporateInventoryPage from './pages/Inventory/CorporateInventoryPage.jsx';
import ManagedOfficesInventoryPage from './pages/Inventory/ManagedOfficesInventoryPage.jsx';
import WarehousesInventoryPage from './pages/Inventory/WarehousesInventoryPage.jsx';
import RetailMallInventoryPage from './pages/Inventory/RetailMallInventoryPage.jsx';

// --- PROJECTS SUB-PAGES ---
// Changed extensions to .jsx
import ProjectsMasterPage from './pages/Projects/ProjectsMasterPage.jsx';
import CorporateProjectsPage from './pages/Projects/CorporateProjectsPage.jsx';
import CoworkingProjectsPage from './pages/Projects/CoworkingProjectsPage.jsx';
import WarehousesProjectsPage from './pages/Projects/WarehousesProjectsPage.jsx';
import RetailMallProjectsPage from './pages/Projects/RetailMallProjectsPage.jsx';

// --- CONTACT SUB-PAGES & MASTER LAYOUT ---
// Changed extensions to .jsx
import ContactsMasterPage from './pages/Contacts/ContactsMasterPage.jsx';
import ClientContactsPage from './pages/Contacts/ClientContactsPage.jsx';
import DeveloperContactsPage from './pages/Contacts/DeveloperContactsPage.jsx';
import IndividualOwnerContactsPage from './pages/Contacts/IndividualOwnerContactsPage.jsx';
import BrokerContactsPage from './pages/Contacts/BrokerContactsPage.jsx';
import OthersContactsPage from './pages/Contacts/OthersContactsPage.jsx';

// --- IMPORT/EXPORT HUB ---
// Changed extension to .jsx
import ImportExportHub from './pages/ImportExportHub.jsx';

// --- PLACEHOLDER VIEWS (Keep if used, otherwise remove) ---
// const DetailView = ({ type }) => <h1>🏗️ {type} Detail View (ID: :id)</h1>;
// const NewForm = ({ type }) => <h1>📝 New {type} Form</h1>;

// --- CORRECTED PROTECTED ROUTE WRAPPER ---
const ProtectedRoute = ({ children, requiredRole }) => {
  // Check for token first for basic authentication
  const isAuthenticated = !!localStorage.getItem('userToken');
  // Then get the role
  const userRole = localStorage.getItem('userRole'); // Expects 'admin' or 'employee'

  // 1. If not authenticated (no token), redirect to login
  if (!isAuthenticated) {
    // Optional: Clear role if token is missing, in case they got left over
    localStorage.removeItem('userRole');
    return <Navigate to="/login" replace />;
  }

  // 2. Define access levels (higher number means more access)
  const accessLevels = {
    'guest': 0, // Should not happen if authenticated, but good for default
    'employee': 1,
    'admin': 2
  };

  const userLevel = accessLevels[userRole] || 0; // Get level for logged-in user
  const requiredLevel = accessLevels[requiredRole] || 0; // Get level needed for this route

  // 3. Check if user's level meets or exceeds the required level
  if (userLevel >= requiredLevel) {
    return children; // Access granted! Render the child component (e.g., MainLayout)
  } else {
    // 4. If access level is too low, redirect to dashboard
    // (e.g., employee trying to access admin page like /users)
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

        {/* --- EMPLOYEE + ADMIN ACCESSIBLE ROUTES --- */}
        {/* Requires at least 'employee' level access */}
        <Route element={<ProtectedRoute requiredRole="employee"><MainLayout /></ProtectedRoute>}>
            {/* Core */}
            <Route path="/dashboard" element={<MainDashboard />} />
            <Route path="/user-profile" element={<UserProfilePage />} />

            {/* Lands */}
            <Route path="/lands" element={<LandsMasterPage />}>
                <Route index element={<Navigate to="all" replace />} />
                <Route path="all" element={<AllLandsPage />} />
                {/* Add specific land detail/new routes if needed, using placeholders for now */}
                {/* <Route path=":type/:id" element={<DetailView type="Land" />} /> */}
                {/* <Route path=":type/new" element={<NewForm type="Land" />} /> */}
            </Route>

            {/* Leads */}
            <Route path="/leads" element={<LeadsMasterPage />}>
                <Route index element={<Navigate to="all" replace />} />
                <Route path="all" element={<AllLeadsPage />} />
                {/* Add EditLeadPage route */}
                {/* <Route path="edit/:id" element={<EditLeadPage />} /> */}
                {/* <Route path=":type/:id" element={<DetailView type="Lead" />} /> */}
            </Route>

            {/* Contacts */}
            <Route path="/contacts" element={<ContactsMasterPage />}>
                <Route index element={<Navigate to="client" replace />} />
                <Route path="client" element={<ClientContactsPage />} />
                <Route path="developer" element={<DeveloperContactsPage />} />
                <Route path="individual-owner" element={<IndividualOwnerContactsPage />} />
                <Route path="broker" element={<BrokerContactsPage />} />
                <Route path="others" element={<OthersContactsPage />} />
                {/* <Route path=":type/new" element={<NewForm type="Contact" />} /> */}
            </Route>

            {/* Developers */}
            <Route path="/developers" element={<DevelopersMasterPage />}>
                <Route index element={<Navigate to="corporate" replace />} />
                <Route path="corporate" element={<CorporateDevelopersPage />} />
                <Route path="coworking" element={<CoworkingDevelopersPage />} />
                <Route path="warehouse" element={<WarehouseDevelopersPage />} />
                <Route path="mall" element={<MallDevelopersPage />} />
                {/* <Route path=":type/new" element={<NewForm type="Developer" />} /> */}
                {/* <Route path=":type/:id" element={<DetailView type="Developer" />} /> */}
            </Route>

            {/* Inventory */}
            <Route path="/inventory" element={<InventoryMasterPage />}>
                <Route index element={<Navigate to="corporate" replace />} />
                <Route path="corporate" element={<CorporateInventoryPage />} />
                <Route path="managed-offices" element={<ManagedOfficesInventoryPage />} />
                <Route path="warehouses" element={<WarehousesInventoryPage />} />
                <Route path="retail" element={<RetailMallInventoryPage />} />
                {/* <Route path=":type/new" element={<NewForm type="Inventory" />} /> */}
                {/* <Route path=":type/:id" element={<DetailView type="Inventory" />} /> */}
            </Route>

            {/* Projects */}
            <Route path="/projects" element={<ProjectsMasterPage />}>
                <Route index element={<Navigate to="corporate" replace />} />
                <Route path="corporate" element={<CorporateProjectsPage />} />
                <Route path="coworking" element={<CoworkingProjectsPage />} />
                <Route path="warehouses" element={<WarehousesProjectsPage />} />
                <Route path="retail" element={<RetailMallProjectsPage />} />
                {/* <Route path=":type/new" element={<NewForm type="Project" />} /> */}
                {/* <Route path=":type/:id" element={<DetailView type="Project" />} /> */}
            </Route>
        </Route>

        {/* --- ADMIN ONLY ROUTES --- */}
        {/* Requires 'admin' level access */}
        <Route element={<ProtectedRoute requiredRole="admin"><MainLayout /></ProtectedRoute>}>
            <Route path="/users" element={<UsersPage />} />
            <Route path="/users/edit/:id" element={<EditUserPage />} />
            <Route path="/pending-actions" element={<PendingActionsPage />} />
            <Route path="/import-export" element={<ImportExportHub />} />
        </Route>

        {/* ======================= 3. FALLBACK/REDIRECTS ======================= */}
        {/* Redirect root path to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch-all 404 Not Found */}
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

