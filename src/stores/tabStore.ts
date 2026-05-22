import { create } from 'zustand';

export interface WorkspaceTab {
  id: string;
  title: string;
  closable: boolean;
}

interface TabState {
  tabs: WorkspaceTab[];
  activeTabId: string;
  addTab: (tab: Omit<WorkspaceTab, 'closable'> & { closable?: boolean }) => void;
  closeTab: (id: string) => void;
  setActiveTabId: (id: string) => void;
  resetTabs: () => void;
}

const DEFAULT_TABS: WorkspaceTab[] = [
  { id: 'crew-list', title: 'Crew List - Standard', closable: false },
];

export const useTabStore = create<TabState>((set) => ({
  tabs: DEFAULT_TABS,
  activeTabId: 'crew-list',

  addTab: (newTab) => {
    set((state) => {
      // Check if tab already exists
      const existingTab = state.tabs.find((tab) => tab.id === newTab.id);
      
      if (existingTab) {
        return { activeTabId: newTab.id };
      }

      const fullTab: WorkspaceTab = {
        id: newTab.id,
        title: newTab.title,
        closable: newTab.closable !== undefined ? newTab.closable : true,
      };

      return {
        tabs: [...state.tabs, fullTab],
        activeTabId: newTab.id,
      };
    });
  },

  closeTab: (id) => {
    set((state) => {
      const tabIndex = state.tabs.findIndex((tab) => tab.id === id);
      if (tabIndex === -1) return {};

      const filteredTabs = state.tabs.filter((tab) => tab.id !== id);
      
      // If the closed tab was active, determine which tab to activate next
      let nextActiveTabId = state.activeTabId;
      if (state.activeTabId === id) {
        if (filteredTabs.length > 0) {
          // Select previous tab if available, else first tab
          const nextIndex = Math.max(0, tabIndex - 1);
          nextActiveTabId = filteredTabs[nextIndex].id;
        } else {
          nextActiveTabId = '';
        }
      }

      return {
        tabs: filteredTabs,
        activeTabId: nextActiveTabId,
      };
    });
  },

  setActiveTabId: (id) => {
    set({ activeTabId: id });
  },

  resetTabs: () => {
    set({ tabs: DEFAULT_TABS, activeTabId: 'crew-list' });
  },
}));
