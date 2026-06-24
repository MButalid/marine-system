import React, { useState } from 'react';
import { useTabStore } from '../stores/tabStore';
import { useAuthStore } from '../stores/authStore';
import { useCrewStore } from '../stores/crewStore';
import { exportToCSV, printDataset } from '../utils/exportUtils';
import {
  PeopleRegular,
  BuildingRegular,
  GlobeRegular,
  NavigationRegular,
  DocumentRegular,
  RibbonRegular,
  PersonArrowRightRegular,
  PrintRegular,
  TableRegular,
  BookDatabaseRegular,
  DeveloperBoardRegular,
  HistoryRegular,
  InfoRegular,
  AddRegular
} from '@fluentui/react-icons';

type ActiveMenu = 'Modules' | 'Datagroups' | 'Reports' | 'Payroll' | 'View' | 'Tools' | 'Setup' | 'Service Desk';

export const Ribbon: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>('Modules');
  const addTab = useTabStore((state) => state.addTab);
  const activeTabId = useTabStore((state) => state.activeTabId);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const handleAddCrew = () => {
    addTab({ id: 'crew-list', title: 'Crew List - Standard' });
    useCrewStore.getState().setSelectedCrewId(null);
    useCrewStore.getState().setDrawerOpen(true);
  };

  const menus: ActiveMenu[] = [
    'Modules',
    'Datagroups',
    'Reports',
    'Payroll',
    'View',
    'Tools',
    'Setup',
    'Service Desk'
  ];

  return (
    <div className="flex flex-col bg-white border-b border-gray-300 select-none w-full">
      {/* 1. Top Menu Bar */}
      <div className="flex justify-between items-center bg-gray-100 px-3 h-8 border-b border-gray-200">
        <div className="flex space-x-1 items-end h-full">
          {/* Quick Access Icon placeholder */}
          <div className="h-7 w-7 flex items-center justify-center font-bold text-xs bg-primary text-white border border-primary-dark select-none mr-2">
            A
          </div>
          
          {menus.map((menu) => (
            <button
              key={menu}
              onClick={() => setActiveMenu(menu)}
              className={`px-3 py-1 text-xs font-medium cursor-pointer transition-all duration-75 border-t-2 border-x border-transparent hover:bg-gray-200 hover:text-black ${
                activeMenu === menu
                  ? 'bg-white border-t-primary border-x-gray-300 text-gray-900 font-semibold shadow-sm z-10 -mb-[1px]'
                  : 'text-gray-600'
              }`}
            >
              {menu}
            </button>
          ))}
        </div>

        {/* User Session Info / Logout Quick Trigger */}
        <div className="flex items-center space-x-3 text-xs text-gray-500 pr-2">
          <span>Logged in as: <strong className="text-gray-700 capitalize">{user?.username}</strong> ({user?.role})</span>
          <button
            onClick={logout}
            className="flex items-center space-x-1 text-red-600 hover:text-red-800 cursor-pointer font-medium"
          >
            <PersonArrowRightRegular className="h-4 w-4" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* 2. Ribbon Content Area */}
      <div className="h-20 bg-gray-50 px-2 py-1.5 flex items-stretch space-x-3 overflow-x-auto overflow-y-hidden border-b border-gray-300">
        
        {/* ================== MODULES MENU CONTENT ================== */}
        {activeMenu === 'Modules' && (
          <>
            {/* Group: General */}
            <div className="flex flex-col justify-between border-r border-gray-200 pr-3">
              <div className="flex items-stretch space-x-1 h-full">
                {/* Large Button: Crew List */}
                <button
                  onClick={() => addTab({ id: 'crew-list', title: 'Crew List - Standard' })}
                  className="flex flex-col items-center justify-center w-16 px-1 rounded-sm hover:bg-primary-light hover:text-primary-dark transition-all duration-700 cursor-pointer group"
                >
                  <PeopleRegular className="h-8 w-8 text-primary group-hover:scale-105 transition-transform" />
                  <span className="text-[10px] text-center font-medium leading-3 mt-1">Crew List</span>
                </button>
                
                {/* Small Buttons Column */}
                <div className="flex flex-col justify-center space-y-0.5 pl-1">
                  {!isReadOnly && (
                    <button
                      onClick={handleAddCrew}
                      className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-750 cursor-pointer"
                    >
                      <AddRegular className="h-3.5 w-3.5 text-primary" />
                      <span>Add Crew</span>
                    </button>
                  )}
                  <button
                    onClick={() => addTab({ id: 'rotation-plan', title: 'Rotation Plan' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-755 cursor-pointer"
                  >
                    <DeveloperBoardRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Rotation Plan</span>
                  </button>
                  <button
                    onClick={() => addTab({ id: 'crew-change', title: 'Crew Change' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-755 cursor-pointer"
                  >
                    <HistoryRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Crew Change</span>
                  </button>
                </div>
              </div>
              <span className="text-[9px] text-gray-400 text-center uppercase tracking-wider font-semibold">General</span>
            </div>

            {/* Group: View / Reports Stubs */}
            <div className="flex flex-col justify-between border-r border-gray-200 px-3">
              <div className="flex items-center space-x-2 h-full">
                <button
                  onClick={() => printDataset(activeTabId)}
                  className="flex flex-col items-center justify-center w-14 px-1 rounded-sm hover:bg-primary-light hover:text-primary-dark transition-all duration-700 cursor-pointer group"
                  title="Print active view data"
                >
                  <PrintRegular className="h-7 w-7 text-primary group-hover:scale-105 transition-transform" />
                  <span className="text-[10px] text-center leading-3 mt-0.5 font-medium">Quick Print</span>
                </button>
                <button
                  onClick={() => exportToCSV(activeTabId)}
                  className="flex flex-col items-center justify-center w-14 px-1 rounded-sm hover:bg-primary-light hover:text-primary-dark transition-all duration-700 cursor-pointer group"
                  title="Export active grid table to CSV"
                >
                  <TableRegular className="h-7 w-7 text-primary group-hover:scale-105 transition-transform" />
                  <span className="text-[10px] text-center leading-3 mt-0.5 font-medium">Export Grid</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 text-center uppercase tracking-wider font-semibold">Output</span>
            </div>

            {/* Info Box Banner */}
            <div className="flex items-center pl-2 text-xs text-gray-500 font-medium italic">
              ✨ Hint: Click "Crew List" to explore the main crew matrix.
            </div>
          </>
        )}

        {/* ================== SETUP MENU CONTENT ================== */}
        {activeMenu === 'Setup' && (
          <>
            {/* Group: Organization Config */}
            <div className="flex flex-col justify-between border-r border-gray-200 pr-3">
              <div className="flex items-stretch space-x-1 h-full">
                <button
                  onClick={() => addTab({ id: 'org-setup', title: 'Organization Setup' })}
                  className="flex flex-col items-center justify-center w-20 px-1 rounded-sm hover:bg-primary-light hover:text-primary-dark transition-all cursor-pointer group"
                >
                  <BuildingRegular className="h-8 w-8 text-primary group-hover:scale-105 transition-transform" />
                  <span className="text-[10px] text-center font-medium leading-3 mt-1">Org Setup</span>
                </button>
              </div>
              <span className="text-[9px] text-gray-400 text-center uppercase tracking-wider font-semibold">Enterprise</span>
            </div>

            {/* Group: Reference Tables / Lookup CRUD */}
            <div className="flex flex-col justify-between border-r border-gray-200 px-3">
              <div className="flex items-stretch h-full space-x-3">
                {/* Small Column 1 */}
                <div className="flex flex-col justify-center space-y-1">
                  <button
                    onClick={() => addTab({ id: 'ranks-lookup', title: 'Ranks Lookup' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    <BookDatabaseRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Ranks</span>
                  </button>
                  <button
                    onClick={() => addTab({ id: 'nationalities-lookup', title: 'Nationalities Lookup' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    <GlobeRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Nationalities</span>
                  </button>
                </div>

                {/* Small Column 2 */}
                <div className="flex flex-col justify-center space-y-1">
                  <button
                    onClick={() => addTab({ id: 'ports-lookup', title: 'Ports Lookup' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    <NavigationRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Ports</span>
                  </button>
                  <button
                    onClick={() => addTab({ id: 'doc-types-lookup', title: 'Document Types' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    <DocumentRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Document Types</span>
                  </button>
                </div>

                {/* Small Column 3 */}
                <div className="flex flex-col justify-center space-y-1">
                  <button
                    onClick={() => addTab({ id: 'cert-types-lookup', title: 'Certificate Types' })}
                    className="flex items-center space-x-1.5 px-1.5 py-0.5 rounded-sm hover:bg-primary-light hover:text-primary text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    <RibbonRegular className="h-3.5 w-3.5 text-primary" />
                    <span>Certificate Types</span>
                  </button>
                </div>
              </div>
              <span className="text-[9px] text-gray-400 text-center uppercase tracking-wider font-semibold">Reference Data</span>
            </div>
          </>
        )}

        {/* ================== OTHER MENU PLACEHOLDERS ================== */}
        {activeMenu !== 'Modules' && activeMenu !== 'Setup' && (
          <div className="flex items-center space-x-3 text-gray-400 px-3">
            <InfoRegular className="h-5 w-5 text-gray-300" />
            <span className="text-xs">
              The <strong>{activeMenu}</strong> module ribbon is disabled in MVP 1. Toggle back to <strong>Modules</strong> or <strong>Setup</strong> for functional items.
            </span>
          </div>
        )}

      </div>
    </div>
  );
};
