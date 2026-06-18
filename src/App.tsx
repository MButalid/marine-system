import React, { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { LoginScreen } from './components/LoginScreen';
import { Ribbon } from './components/Ribbon';
import { OrgHeader } from './components/OrgHeader';
import { LeftSidebar } from './components/LeftSidebar';
import { TabWorkspace } from './components/TabWorkspace';
import { CrewDrawer } from './components/CrewDrawer';

const App: React.FC = () => {
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Authenticate Shield
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Shell Workspace Layout
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white select-none">
      
      {/* 1. Header Banner: Ribbon Navigation + Enterprise Badge */}
      <div className="flex items-stretch justify-between bg-gray-100 border-b border-gray-300 shrink-0">
        <div className="flex-1 min-w-0">
          <Ribbon />
        </div>
        <div className="shrink-0 border-l border-gray-200">
          <OrgHeader />
        </div>
      </div>

      {/* 2. Workspace Row: Sidebar + Tabbed Viewport */}
      <div className="flex-1 flex items-stretch overflow-hidden">
        <LeftSidebar />
        <TabWorkspace />
      </div>

      {/* 3. Bottom Desktop Status Bar */}
      <div className="h-6 bg-primary text-white flex items-center justify-between px-3 text-xs shrink-0 select-none font-medium">
        <div className="flex items-center space-x-4">
          <span>
            Environment: <strong className="text-green-200">Sandbox</strong>
          </span>
          <span className="hidden sm:inline">
            Status: <strong className="text-green-200">Online</strong>
          </span>
          <span className="hidden md:inline">
            Active Workspace: <strong className="text-green-200">Adonis Personnel Standard</strong>
          </span>
        </div>
        <div className="text-right">
          <span>Adonis HR Clone MVP 1 v1.0.0</span>
        </div>
      </div>

      {/* Global Crew Drawer (Slides in on demand) */}
      <CrewDrawer />
      
    </div>
  );
};

export default App;
