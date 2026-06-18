import { create } from 'zustand';

export interface RotationRecord {
  id: string;
  crewId: string;      // References CrewMember.id
  companyId: string;   // References Company.id (Vessel pool)
  startDate: string;   // YYYY-MM-DD
  endDate: string;     // YYYY-MM-DD
  status: 'planned' | 'active' | 'completed';
  notes: string;
}

interface RotationState {
  rotations: RotationRecord[];
  timelinePeriod: '1m' | '3m' | '6m';
  
  // Actions
  addRotation: (record: Omit<RotationRecord, 'id'>) => void;
  updateRotation: (id: string, record: Partial<Omit<RotationRecord, 'id'>>) => void;
  deleteRotation: (id: string) => void;
  setTimelinePeriod: (period: '1m' | '3m' | '6m') => void;
}

// Helper: Calculate dates relative to today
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

const PRESEEDED_ROTATIONS: RotationRecord[] = [
  {
    id: 'rot_1',
    crewId: 'crew_1', // Robert Mercer
    companyId: 'c1',  // Adonis Shipping Line
    startDate: getPastDateString(20),
    endDate: getFutureDateString(70),
    status: 'active',
    notes: 'Primary Master contract for voyage #202A.'
  },
  {
    id: 'rot_2',
    crewId: 'crew_2', // Elena Vance
    companyId: 'c2',  // Nordic Tankers
    startDate: getPastDateString(75),
    endDate: getPastDateString(10),
    status: 'completed',
    notes: 'Completed relief voyage in the Baltic Sea.'
  },
  {
    id: 'rot_3',
    crewId: 'crew_2', // Elena Vance
    companyId: 'c2',  // Nordic Tankers
    startDate: getFutureDateString(20),
    endDate: getFutureDateString(110),
    status: 'planned',
    notes: 'Next scheduled tour as Chief Engineer.'
  },
  {
    id: 'rot_4',
    crewId: 'crew_3', // Juan Dela Cruz
    companyId: 'c1',  // Adonis Shipping Line
    startDate: getPastDateString(5),
    endDate: getFutureDateString(40),
    status: 'active',
    notes: 'AB seaman assignment.'
  }
];

const saveToStorage = (rotations: RotationRecord[]) => {
  localStorage.setItem('adonis_rotation_settings', JSON.stringify({ rotations }));
};

export const useRotationStore = create<RotationState>((set) => {
  const saved = localStorage.getItem('adonis_rotation_settings');
  const parsed = saved ? JSON.parse(saved) : null;
  const initialRotations = parsed && Array.isArray(parsed.rotations) && parsed.rotations.length > 0
    ? parsed.rotations
    : PRESEEDED_ROTATIONS;

  return {
    rotations: initialRotations,
    timelinePeriod: '3m',

    addRotation: (record) => {
      set((state) => {
        const id = 'rot_' + Math.random().toString(36).substr(2, 9);
        const newRecord: RotationRecord = { ...record, id };
        const rotations = [...state.rotations, newRecord];
        saveToStorage(rotations);
        return { rotations };
      });
    },

    updateRotation: (id, updatedFields) => {
      set((state) => {
        const rotations = state.rotations.map((r) =>
          r.id === id ? { ...r, ...updatedFields } : r
        );
        saveToStorage(rotations);
        return { rotations };
      });
    },

    deleteRotation: (id) => {
      set((state) => {
        const rotations = state.rotations.filter((r) => r.id !== id);
        saveToStorage(rotations);
        return { rotations };
      });
    },

    setTimelinePeriod: (timelinePeriod) => {
      set({ timelinePeriod });
    }
  };
});
