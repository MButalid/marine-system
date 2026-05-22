import React from 'react';
import { useTabStore } from '../stores/tabStore';
import { DismissRegular, InfoRegular, BoxMultipleRegular, TableRegular } from '@fluentui/react-icons';
import { OrgSetup } from './OrgSetup';

export const TabWorkspace: React.FC = () => {
  const { tabs, activeTabId, setActiveTabId, closeTab } = useTabStore();

  const handleClose = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent selecting the tab while closing
    closeTab(id);
  };

  const renderTabContent = () => {
    switch (activeTabId) {
      case 'crew-list':
        return (
          <div className="flex-1 bg-white p-6 flex flex-col items-center justify-center border border-gray-200 shadow-inner select-text">
            <div className="max-w-2xl text-center space-y-4">
              <div className="h-16 w-16 bg-green-50 border border-green-200 rounded-full flex items-center justify-center mx-auto text-primary">
                <BoxMultipleRegular className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Crew List - Standard Grid (Stub)</h2>
              <p className="text-sm text-gray-500 max-w-lg mx-auto">
                This is the main crew registry workspace. In **Phase 4**, we will replace this placeholder with a dense, interactive **AG Grid Community** matrix including inline photo column, full sorting/filtering, and drag-to-group functionality.
              </p>
              
              {/* Mock Wireframe Grid Header */}
              <div className="bg-gray-50 border border-gray-300 w-full mt-6 text-left text-xs font-semibold text-gray-600 divide-y divide-gray-200">
                <div className="bg-gray-100 px-3 py-2 text-[10px] text-gray-400 uppercase tracking-wider">
                  Drag a column header here to group by that column
                </div>
                <div className="grid grid-cols-6 gap-2 px-3 py-2 bg-gray-200 text-gray-700">
                  <div>PIN</div>
                  <div>Photo</div>
                  <div>Full Name</div>
                  <div>Rank</div>
                  <div>NAT</div>
                  <div>Status</div>
                </div>
                <div className="grid grid-cols-6 gap-2 px-3 py-2 text-gray-400 italic">
                  <div>PIN-1002</div>
                  <div className="h-4 w-4 bg-gray-300 rounded-full"></div>
                  <div>Capt. Robert Mercer</div>
                  <div>Master</div>
                  <div>GBR</div>
                  <div className="text-green-600 font-medium">Active</div>
                </div>
                <div className="grid grid-cols-6 gap-2 px-3 py-2 text-gray-400 italic">
                  <div>PIN-1094</div>
                  <div className="h-4 w-4 bg-gray-300 rounded-full"></div>
                  <div>Chief Eng. Elena Vance</div>
                  <div>Chief Engineer</div>
                  <div>UKR</div>
                  <div className="text-amber-600 font-medium">On Leave</div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border-l-4 border-blue-500 text-blue-800 text-xs font-medium flex items-center space-x-2 text-left">
                <InfoRegular className="h-4 w-4 shrink-0 text-blue-600" />
                <span>Interact with the top Ribbon menu and left sidebar filter stubs to toggle layout configurations.</span>
              </div>
            </div>
          </div>
        );
      case 'org-setup':
        return <OrgSetup />;
      case 'ranks-lookup':
      case 'nationalities-lookup':
      case 'ports-lookup':
      case 'doc-types-lookup':
      case 'cert-types-lookup':
        const nameMapping: Record<string, string> = {
          'ranks-lookup': 'Ranks Registry',
          'nationalities-lookup': 'Nationalities Registry',
          'ports-lookup': 'Ports Registry',
          'doc-types-lookup': 'Document Types Registry',
          'cert-types-lookup': 'Certificate Types Registry',
        };
        return (
          <div className="flex-1 bg-white p-6 flex flex-col items-center justify-center border border-gray-200 shadow-inner select-text">
            <div className="max-w-xl text-center space-y-4">
              <div className="h-16 w-16 bg-purple-50 border border-purple-200 rounded-full flex items-center justify-center mx-auto text-purple-600">
                <TableRegular className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">{nameMapping[activeTabId]} (Stub)</h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                This registry maintains official references utilized throughout the app. In **Phase 3**, we will integrate a clean CRUD setup table here.
              </p>
              <div className="p-3 bg-purple-50 border-l-4 border-purple-500 text-purple-800 text-xs font-medium text-left">
                <span>Setup reference data will be stored securely in localStorage and synced instantly to the main Crew registry forms.</span>
              </div>
            </div>
          </div>
        );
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
