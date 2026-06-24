import { create } from 'zustand';

export interface CrewChangeRecord {
  id: string;
  crewId: string;      // References CrewMember.id
  companyId: string;   // References Company.id (Vessel pool)
  type: 'sign_on' | 'sign_off';
  date: string;        // YYYY-MM-DD
  portId: string;      // References Port.id
  status: 'scheduled' | 'completed' | 'cancelled';
  flightDetails: string;
  travelAgent: string;
  notes: string;
}

interface CrewChangeState {
  crewChanges: CrewChangeRecord[];
  activeSubTab: 'scheduler' | 'travel';
  
  // Actions
  addCrewChange: (record: Omit<CrewChangeRecord, 'id'>) => void;
  updateCrewChange: (id: string, record: Partial<Omit<CrewChangeRecord, 'id'>>) => void;
  deleteCrewChange: (id: string) => void;
  setActiveSubTab: (tab: 'scheduler' | 'travel') => void;
}

// Helper: Calculate dates relative to today (2026-06-25 is our reference)
const getFutureDateString = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

const getPastDateString = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const PRESEEDED_CHANGES: CrewChangeRecord[] = [
  {
    id: 'chg_1',
    crewId: 'crew_1', // Robert Mercer
    companyId: 'c1',  // Adonis Shipping Line
    type: 'sign_off',
    date: getFutureDateString(3), // Scheduled 3 days from now
    portId: 'p1',  // Rotterdam
    status: 'scheduled',
    flightDetails: 'KLM KL809 (AMS to LHR) - Dep: 14:20, Arr: 14:40',
    travelAgent: 'Global Maritime Travel Ltd',
    notes: 'Master rotation relief. Relief captain is pre-assigned.'
  },
  {
    id: 'chg_2',
    crewId: 'crew_2', // Elena Vance
    companyId: 'c2',  // Nordic Tankers
    type: 'sign_off',
    date: getPastDateString(19), // Completed 19 days ago
    portId: 'p4',  // Bergen
    status: 'completed',
    flightDetails: 'SAS SK2862 (BGO to KBP) - Dep: 09:10, Arr: 13:55',
    travelAgent: 'Nordic Logistics Crewing',
    notes: 'Regular sign-off after 3-month tour.'
  },
  {
    id: 'chg_3',
    crewId: 'crew_2', // Elena Vance
    companyId: 'c2',  // Nordic Tankers
    type: 'sign_on',
    date: getFutureDateString(20), // Scheduled 20 days from now
    portId: 'p2',  // Singapore
    status: 'scheduled',
    flightDetails: 'SIA SQ327 (MUC to SIN) - Dep: 13:10, Arr: 07:15 (+1)',
    travelAgent: 'Global Maritime Travel Ltd',
    notes: 'Joining vessel Nordic Empress at anchorage.'
  },
  {
    id: 'chg_4',
    crewId: 'crew_3', // Juan Dela Cruz
    companyId: 'c1',  // Adonis Shipping Line
    type: 'sign_off',
    date: getFutureDateString(25), // Scheduled 25 days from now
    portId: 'p3',  // Houston
    status: 'scheduled',
    flightDetails: 'PAL PR127 (IAH to MNL) - Dep: 19:30, Arr: 06:10 (+2)',
    travelAgent: 'V-Ships Travel Agency',
    notes: 'End of AB contract. Return flights booked.'
  }
];

const saveToStorage = (crewChanges: CrewChangeRecord[]) => {
  localStorage.setItem('adonis_crew_change_settings', JSON.stringify({ crewChanges }));
};

export const useCrewChangeStore = create<CrewChangeState>((set) => {
  const saved = localStorage.getItem('adonis_crew_change_settings');
  const parsed = saved ? JSON.parse(saved) : null;
  const initialChanges = parsed && Array.isArray(parsed.crewChanges) && parsed.crewChanges.length > 0
    ? parsed.crewChanges
    : PRESEEDED_CHANGES;

  return {
    crewChanges: initialChanges,
    activeSubTab: 'scheduler',

    addCrewChange: (record) => {
      set((state) => {
        const id = 'chg_' + Math.random().toString(36).substr(2, 9);
        const newRecord: CrewChangeRecord = { ...record, id };
        const crewChanges = [...state.crewChanges, newRecord];
        saveToStorage(crewChanges);
        return { crewChanges };
      });
    },

    updateCrewChange: (id, updatedFields) => {
      set((state) => {
        const crewChanges = state.crewChanges.map((c) =>
          c.id === id ? { ...c, ...updatedFields } : c
        );
        saveToStorage(crewChanges);
        return { crewChanges };
      });
    },

    deleteCrewChange: (id) => {
      set((state) => {
        const crewChanges = state.crewChanges.filter((c) => c.id !== id);
        saveToStorage(crewChanges);
        return { crewChanges };
      });
    },

    setActiveSubTab: (activeSubTab) => {
      set({ activeSubTab });
    }
  };
});
