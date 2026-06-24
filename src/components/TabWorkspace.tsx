import React from 'react';
import { useTabStore } from '../stores/tabStore';
import { DismissRegular } from '@fluentui/react-icons';
import { OrgSetup } from './OrgSetup';
import { RanksSetup } from './RanksSetup';
import { NationalitiesSetup } from './NationalitiesSetup';
import { PortsSetup } from './PortsSetup';
import { DocTypesSetup } from './DocTypesSetup';
import { CertTypesSetup } from './CertTypesSetup';
import { CrewList } from './CrewList';
import { RotationPlan } from './RotationPlan';
import { CrewChange } from './CrewChange';

export const TabWorkspace: React.FC = () => {
  const { tabs, activeTabId, setActiveTabId, closeTab } = useTabStore();

  const handleClose = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent selecting the tab while closing
    closeTab(id);
  };

  const renderTabContent = () => {
    switch (activeTabId) {
      case 'crew-list':
        return <CrewList />;
      case 'org-setup':
        return <OrgSetup />;
      case 'ranks-lookup':
        return <RanksSetup />;
      case 'nationalities-lookup':
        return <NationalitiesSetup />;
      case 'ports-lookup':
        return <PortsSetup />;
      case 'doc-types-lookup':
        return <DocTypesSetup />;
      case 'cert-types-lookup':
        return <CertTypesSetup />;
      case 'rotation-plan':
        return <RotationPlan />;
      case 'crew-change':
        return <CrewChange />;
      default:
        return (
          <div className="flex-1 bg-gray-50 flex items-center justify-center">
            <span className="text-gray-400 text-xs italic">Select a tab or module to begin.</span>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-workspace-bg">
      {/* Tab bar header */}
      <div className="flex bg-gray-200 border-b border-gray-300 pl-1 h-9 select-none items-end overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`group flex items-center h-[31px] px-3.5 border-t-2 border-x transition-colors cursor-pointer select-none -mb-[1px] text-xs font-medium ${
                isActive
                  ? 'bg-white border-t-primary border-x-gray-300 text-gray-800 font-semibold z-10'
                  : 'bg-gray-150 border-t-transparent border-x-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-800'
              }`}
            >
              <span className="truncate max-w-[140px]">{tab.title}</span>
              {tab.closable && (
                <button
                  onClick={(e) => handleClose(e, tab.id)}
                  className="ml-2 p-0.5 rounded-full hover:bg-gray-200 hover:text-red-600 text-gray-400 transition-all flex items-center justify-center cursor-pointer"
                  title="Close tab"
                >
                  <DismissRegular className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Main content body viewport */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        {renderTabContent()}
      </div>
    </div>
  );
};
