import Sidebar, { BurgerMenuButton } from './Sidebar';
import { useState } from 'react';

function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex">
      {/* Burger Menu Button */}
      <BurgerMenuButton 
        isOpen={isSidebarOpen} 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
      />
      
      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        onSignOut={() => console.log('Sign out')}
      />
      
      {/* Main Content */}
      <main className="flex-1">
        {/* Your content here */}
      </main>
    </div>
  );
}