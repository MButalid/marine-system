import React, { useState } from 'react';
import { useCrewStore } from '../stores/crewStore';
import {
  NavigationRegular,
  PanelLeftContractRegular,
  PanelLeftExpandRegular,
  FolderRegular,
  CheckmarkCircleRegular,
  DocumentRegular,
  PeopleSearchRegular
} from '@fluentui/react-icons';

export const LeftSidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const { activeFilter, setActiveFilter } = useCrewStore();

  const filters = [
    { id: 'all', label: 'All Crew (Standard)', icon: NavigationRegular },
    { id: 'active', label: 'Active Crew Only', icon: CheckmarkCircleRegular },
    { id: 'leave', label: 'Crew On Leave', icon: FolderRegular },
    { id: 'docs-expiring', label: 'Expiring Documents', icon: DocumentRegular },
    { id: 'search-filter', label: 'Advanced Search', icon: PeopleSearchRegular },
  ];

  return (
    <div
      className={`bg-gray-100 border-r border-gray-300 flex flex-col items-stretch h-full select-none select-none transition-all duration-200 ${
        isCollapsed ? 'w-9' : 'w-56'
      }`}
    >
      {/* Sidebar Header & Toggle */}
      <div className="flex items-center justify-between px-2 h-9 border-b border-gray-200 bg-gray-200">
        {!isCollapsed && (
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider pl-1">
            Navigation
          </span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 hover:bg-gray-300 rounded-sm text-gray-600 transition-colors cursor-pointer ml-auto"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <PanelLeftExpandRegular className="h-4 w-4" />
          ) : (
            <PanelLeftContractRegular className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Expanded Sidebar Content */}
      {!isCollapsed ? (
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2 mb-1.5">
              Crew Filters
            </div>
            <div className="space-y-0.5">
              {filters.map((filter) => {
                const IconComponent = filter.icon;
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`w-full flex items-center space-x-2 px-2.5 py-1.5 text-xs text-left cursor-pointer transition-all duration-75 ${
                      isActive
                        ? 'bg-primary text-white font-semibold'
                        : 'text-gray-700 hover:bg-gray-200 hover:text-black'
                    }`}
                  >
                    <IconComponent className={`h-4 w-4 ${isActive ? 'text-white' : 'text-primary'}`} />
                    <span className="truncate">{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current view status box */}
          <div className="p-3 bg-white border border-gray-200 shadow-sm mx-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              Active Layout
            </span>
            <span className="text-xs font-semibold text-gray-800 mt-1 block">
              View: Standard
            </span>
            <p className="text-[10px] text-gray-500 mt-1.5 leading-normal">
              Showing default standard layout. Drag column headers in grid to group by categories.
            </p>
          </div>
        </div>
      ) : (
        /* Collapsed Sidebar - Vertical Text Badge */
        <div className="flex-1 flex flex-col items-center justify-start py-6 space-y-8 select-none">
          <NavigationRegular className="h-4 w-4 text-primary" />
          <div
            className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pointer-events-none transform rotate-90 origin-center whitespace-nowrap"
            style={{ width: '0px', height: '100px', marginTop: '40px' }}
          >
            VIEW: STANDARD
          </div>
        </div>
      )}
    </div>
  );
};
