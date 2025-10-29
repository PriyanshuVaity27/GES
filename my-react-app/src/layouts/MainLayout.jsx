// src/layouts/MainLayout.jsx (Updated)
import React, { useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar'; 
import Header from '../components/Header'; // <-- Import Header

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    console.log("User signed out and redirected to login.");
    setIsSidebarOpen(false); 
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onSignOut={handleSignOut} />
      
      <div className="flex-1 bg-gray-100 h-screen overflow-y-auto">
        
        {/* Header/Navbar: Sticky top for mobile menu button visibility */}
        <header className="p-4 bg-white shadow-md flex items-center sticky top-0 z-10">
          
          {/* Menu Button (Mobile Toggle) */}
          <button 
            onClick={() => setIsSidebarOpen(true)} 
            className="text-slate-800 text-2xl mr-4 md:hidden"
            aria-label="Toggle Menu"
          >
            ☰
          </button>
          
          {/* 🎯 Use the new Header Component here */}
          <Header /> 
        </header>

        <main className="p-6">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
};

export default MainLayout;