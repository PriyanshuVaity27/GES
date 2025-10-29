import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// --- LAYOUTS ---
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// --- PUBLIC PAGES ---
import LoginPage from './pages/Auth/LoginPage';

// --- CORE VIEWS (Importing all necessary pages) ---
import MainDashboard from './pages/Dashboard/MainDashboard';
import UsersPage from './pages/UsersPage';
import UserProfilePage from './pages/UserProfilePage'; 
import PendingActionsPage from './pages/PendingActions'; 

// --- LEADS SUB-PAGES ---
import LeadsMasterPage from './pages/Leads/LeadsMasterPage'; 
import AllLeadsPage from './pages/Leads/AllLeadsPage'; 

// --- LANDS SUB-PAGES ---
import LandsMasterPage from './pages/Lands/LandsMasterPage'; 
import AllLandsPage from './pages/Lands/AllLandsPage'; 

// --- DEVELOPERS SUB-PAGES ---
import DevelopersMasterPage from './pages/Developers/DevelopersMasterPage'; 
import CorporateDevelopersPage from './pages/Developers/CorporateDevelopersPage';
import CoworkingDevelopersPage from './pages/Developers/CoworkingDevelopersPage';
import WarehouseDevelopersPage from './pages/Developers/WarehouseDevelopersPage';
import MallDevelopersPage from './pages/Developers/MallDevelopersPage';

// --- INVENTORY SUB-PAGES ---
import InventoryMasterPage from './pages/Inventory/InventoryMasterPage'; 
import CorporateInventoryPage from './pages/Inventory/CorporateInventoryPage';
import ManagedOfficesInventoryPage from './pages/Inventory/ManagedOfficesInventoryPage';
import WarehousesInventoryPage from './pages/Inventory/WarehousesInventoryPage';
import RetailMallInventoryPage from './pages/Inventory/RetailMallInventoryPage';

// --- PROJECTS SUB-PAGES ---
import ProjectsMasterPage from './pages/Projects/ProjectsMasterPage'; 
import CorporateProjectsPage from './pages/Projects/CorporateProjectsPage';
import CoworkingProjectsPage from './pages/Projects/CoworkingProjectsPage';
import WarehousesProjectsPage from './pages/Projects/WarehousesProjectsPage';
import RetailMallProjectsPage from './pages/Projects/RetailMallProjectsPage';

// --- CONTACT SUB-PAGES & MASTER LAYOUT ---
import ContactsMasterPage from './pages/Contacts/ContactsMasterPage';
import ClientContactsPage from './pages/Contacts/ClientContactsPage';
import DeveloperContactsPage from './pages/Contacts/DeveloperContactsPage';
import IndividualOwnerContactsPage from './pages/Contacts/IndividualOwnerContactsPage';
import BrokerContactsPage from './pages/Contacts/BrokerContactsPage';
import OthersContactsPage from './pages/Contacts/OthersContactsPage';

// --- IMPORT/EXPORT HUB ---
import ImportExportHub from './pages/ImportExportHub';

// --- PLACEHOLDER VIEWS ---
const DetailView = ({ type }) => <h1>🏗️ {type} Detail View (ID: :id)</h1>;
const NewForm = ({ type }) => <h1>📝 New {type} Form</h1>;

// --- PROTECTED ROUTE WRAPPER (Reads role from localStorage) ---
const ProtectedRoute = ({ children, requiredRole = 'admin' }) => {
  const userRole = localStorage.getItem('userRole');
  const isAuthenticated = !!userRole;

  if (!isAuthenticated) { 
    return <Navigate to="/login" replace />; 
  }

  // If role is 'user' and the requested route requires 'admin' access, block it.
  if (userRole === 'user' && requiredRole === 'admin') {
    return <Navigate to="/dashboard" replace />; 
  }

  return children;
};
// --------------------------------------------------------

function App() {
  return (
    <Router>
      <Routes>
        
        {/* ======================= 1. PUBLIC ROUTES ======================= */}
        <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />

        {/* ======================= 2. PROTECTED ROUTES (ROLE SEGMENTATION) ======================= */}
        
        {/* USER ROLE ROUTES (Minimal Access: Dashboard, Lands/Properties, Profile) */}
        <Route element={<ProtectedRoute requiredRole="user"><MainLayout /></ProtectedRoute>}>
          
          <Route path="/dashboard" element={<MainDashboard />} />
          <Route path="/user-profile" element={<UserProfilePage />} /> 

          {/* LANDS MANAGEMENT (Only Section Visible to Basic User) */}
          <Route path="/lands" element={<LandsMasterPage />}>
            <Route index element={<Navigate to="all" replace />} /> 
            <Route path="all" element={<AllLandsPage />} />
            <Route path=":type/:id" element={<DetailView type="Land" />} />
            <Route path=":type/new" element={<NewForm type="Land" />} />
          </Route>
        </Route>

        {/* ADMIN ONLY ROUTES (Full Management Access) */}
        <Route element={<ProtectedRoute requiredRole="admin"><MainLayout /></ProtectedRoute>}>
          
          <Route path="/users" element={<UsersPage />} />
          <Route path="/pending-actions" element={<PendingActionsPage />} />
          <Route path="/import-export" element={<ImportExportHub />} />
          
          {/* LEADS MANAGEMENT */}
          <Route path="/leads" element={<LeadsMasterPage />}>
            <Route index element={<Navigate to="all" replace />} /> 
            <Route path="all" element={<AllLeadsPage />} />
            <Route path=":type/:id" element={<DetailView type="Lead" />} />
          </Route>
          
          {/* CONTACT MANAGEMENT */}
          <Route path="/contacts" element={<ContactsMasterPage />}>
            <Route index element={<Navigate to="client" replace />} /> 
            <Route path="client" element={<ClientContactsPage />} />
            <Route path="developer" element={<DeveloperContactsPage />} />
            <Route path="individual-owner" element={<IndividualOwnerContactsPage />} />
            <Route path="broker" element={<BrokerContactsPage />} />
            <Route path="others" element={<OthersContactsPage />} />
            <Route path=":type/new" element={<NewForm type="Contact" />} />
          </Route>

          {/* DEVELOPERS MANAGEMENT */}
          <Route path="/developers" element={<DevelopersMasterPage />}>
            <Route index element={<Navigate to="corporate" replace />} /> 
            <Route path="corporate" element={<CorporateDevelopersPage />} />
            <Route path="coworking" element={<CoworkingDevelopersPage />} />
            <Route path="warehouse" element={<WarehouseDevelopersPage />} />
            <Route path="mall" element={<MallDevelopersPage />} />
            <Route path=":type/new" element={<NewForm type="Developer" />} />
            <Route path=":type/:id" element={<DetailView type="Developer" />} />
          </Route>
          
          {/* INVENTORY MANAGEMENT */}
          <Route path="/inventory" element={<InventoryMasterPage />}>
            <Route index element={<Navigate to="corporate" replace />} /> 
            <Route path="corporate" element={<CorporateInventoryPage />} />
            <Route path="managed-offices" element={<ManagedOfficesInventoryPage />} />
            <Route path="warehouses" element={<WarehousesInventoryPage />} />
            <Route path="retail" element={<RetailMallInventoryPage />} />
            <Route path=":type/new" element={<NewForm type="Inventory" />} />
            <Route path=":type/:id" element={<DetailView type="Inventory" />} />
          </Route>

          {/* PROJECTS MANAGEMENT */}
          <Route path="/projects" element={<ProjectsMasterPage />}>
            <Route index element={<Navigate to="corporate" replace />} /> 
            <Route path="corporate" element={<CorporateProjectsPage />} />
            <Route path="coworking" element={<CoworkingProjectsPage />} />
            <Route path="warehouses" element={<WarehousesProjectsPage />} />
            <Route path="retail" element={<RetailMallProjectsPage />} />
            <Route path=":type/new" element={<NewForm type="Project" />} />
            <Route path=":type/:id" element={<DetailView type="Project" />} />
          </Route>

        </Route>
        
        {/* ======================= 3. FALLBACK/REDIRECTS ======================= */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<h1>404 | Page Not Found</h1>} />
        
      </Routes>
    </Router>
  );
}

export default App;