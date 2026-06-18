import { create } from 'zustand';

export interface CrewDocument {
  id: string;
  typeId: string; // references DocumentType.id or CertificateType.id
  number: string;
  issuedDate: string;
  expiryDate: string;
  isCertificate: boolean;
}

export interface CrewMember {
  id: string;
  pin: string;
  photo: string; // base64 or URL
  fullName: string;
  nationalityId: string; // references Nationality.id
  birthdate: string;
  rankId: string; // references Rank.id
  companyId: string; // references Company.id
  phone: string;
  personalIdNo: string;
  passportNo: string;
  passportExpiry: string;
  seamansBookNo: string;
  seamansBookExpiry: string;
  status: 'active' | 'on_leave' | 'signed_off';
  documents: CrewDocument[];
}

interface CrewState {
  crewMembers: CrewMember[];
  selectedCrewId: string | null;
  isDrawerOpen: boolean;
  activeFilter: string; // 'all' | 'active' | 'leave' | 'docs-expiring'

  // Crew Actions
  addCrewMember: (crew: Omit<CrewMember, 'id' | 'documents'>) => void;
  updateCrewMember: (id: string, updatedCrew: Partial<Omit<CrewMember, 'id' | 'documents'>>) => void;
  deleteCrewMember: (id: string) => void;

  // Document Actions (Nested in Crew)
  addDocumentToCrew: (crewId: string, doc: Omit<CrewDocument, 'id'>) => void;
  updateDocumentInCrew: (crewId: string, docId: string, updatedDoc: Partial<Omit<CrewDocument, 'id'>>) => void;
  deleteDocumentFromCrew: (crewId: string, docId: string) => void;

  // View Actions
  setSelectedCrewId: (id: string | null) => void;
  setDrawerOpen: (isOpen: boolean) => void;
  setActiveFilter: (filter: string) => void;
}

// Helper: Calculate mock expiry dates relative to today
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

// Seed Avatars
const AVATAR_1 = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%23e6f4ea" stroke="%23107c41" stroke-width="2"/><circle cx="50" cy="40" r="18" fill="%23107c41"/><path d="M22 82 C22 65, 34 56, 50 56 C66 56, 78 65, 78 82 Z" fill="%23107c41"/></svg>`;
const AVATAR_2 = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%23fdf6f0" stroke="%23d83b01" stroke-width="2"/><circle cx="50" cy="40" r="18" fill="%23d83b01"/><path d="M22 82 C22 65, 34 56, 50 56 C66 56, 78 65, 78 82 Z" fill="%23d83b01"/></svg>`;
const AVATAR_3 = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%23f4f5f7" stroke="%235c2d91" stroke-width="2"/><circle cx="50" cy="40" r="18" fill="%235c2d91"/><path d="M22 82 C22 65, 34 56, 50 56 C66 56, 78 65, 78 82 Z" fill="%235c2d91"/></svg>`;

const PRESEEDED_CREW: CrewMember[] = [
  {
    id: 'crew_1',
    pin: '1002',
    photo: AVATAR_1,
    fullName: 'Capt. Robert Mercer',
    nationalityId: 'n4', // UK (from preseeded lookupStore)
    birthdate: '1974-04-12',
    rankId: 'r1', // Master
    companyId: 'c1', // Adonis Shipping Line
    phone: '+44 20 7946 0192',
    personalIdNo: 'GB-99201A',
    passportNo: 'PP-UK99201',
    passportExpiry: getFutureDateString(365 * 3), // 3 years out (Valid)
    seamansBookNo: 'SB-UK4412',
    seamansBookExpiry: getFutureDateString(365 * 2), // 2 years out (Valid)
    status: 'active',
    documents: [
      {
        id: 'doc_1_1',
        typeId: 'd1', // Passport
        number: 'PP-UK99201',
        issuedDate: getPastDateString(365 * 2),
        expiryDate: getFutureDateString(365 * 3),
        isCertificate: false
      },
      {
        id: 'doc_1_2',
        typeId: 'c1', // STCW CoC
        number: 'COC-MASTER-201',
        issuedDate: getPastDateString(180),
        expiryDate: getFutureDateString(365 * 4),
        isCertificate: true
      }
    ]
  },
  {
    id: 'crew_2',
    pin: '1094',
    photo: AVATAR_2,
    fullName: 'Elena Vance',
    nationalityId: 'n3', // Ukraine
    birthdate: '1982-08-23',
    rankId: 'r2', // Chief Engineer
    companyId: 'c2', // Nordic Tankers
    phone: '+380 44 496 0194',
    personalIdNo: 'UA-881290B',
    passportNo: 'PP-UA88129',
    passportExpiry: getFutureDateString(25), // Expiring in 25 days (Expiring soon <= 90)
    seamansBookNo: 'SB-UA9901',
    seamansBookExpiry: getPastDateString(10), // Expired 10 days ago (Expired)
    status: 'on_leave',
    documents: [
      {
        id: 'doc_2_1',
        typeId: 'd1', // Passport
        number: 'PP-UA88129',
        issuedDate: getPastDateString(365 * 4.9),
        expiryDate: getFutureDateString(25), // Expiring soon
        isCertificate: false
      },
      {
        id: 'doc_2_2',
        typeId: 'd2', // Seaman's Book
        number: 'SB-UA9901',
        issuedDate: getPastDateString(365 * 5),
        expiryDate: getPastDateString(10), // Expired
        isCertificate: false
      },
      {
        id: 'doc_2_3',
        typeId: 'c2', // ENG1 Medical
        number: 'MED-UA-770',
        issuedDate: getPastDateString(90),
        expiryDate: getFutureDateString(270), // Valid
        isCertificate: true
      }
    ]
  },
  {
    id: 'crew_3',
    pin: '1120',
    photo: AVATAR_3,
    fullName: 'Juan Dela Cruz',
    nationalityId: 'n1', // Philippines
    birthdate: '1990-11-02',
    rankId: 'r5', // AB
    companyId: 'c1', // Adonis Shipping Line
    phone: '+63 917 123 4567',
    personalIdNo: 'PH-00992312',
    passportNo: 'PP-PH123456',
    passportExpiry: getFutureDateString(365 * 5), // Valid
    seamansBookNo: 'SB-PH987654',
    seamansBookExpiry: getFutureDateString(75), // Expiring soon (75 days)
    status: 'active',
    documents: [
      {
        id: 'doc_3_1',
        typeId: 'd1', // Passport
        number: 'PP-PH123456',
        issuedDate: getPastDateString(365),
        expiryDate: getFutureDateString(365 * 5),
        isCertificate: false
      },
      {
        id: 'doc_3_2',
        typeId: 'd2', // Seaman's Book
        number: 'SB-PH987654',
        issuedDate: getPastDateString(365 * 4),
        expiryDate: getFutureDateString(75), // Expiring soon
        isCertificate: false
      }
    ]
  }
];

// Helper to save crew members to localStorage
const saveToStorage = (crewMembers: CrewMember[]) => {
  localStorage.setItem('adonis_crew_settings', JSON.stringify({ crewMembers }));
};

export const useCrewStore = create<CrewState>((set) => {
  const saved = localStorage.getItem('adonis_crew_settings');
  const parsed = saved ? JSON.parse(saved) : null;
  const initialCrew = parsed && Array.isArray(parsed.crewMembers) && parsed.crewMembers.length > 0
    ? parsed.crewMembers
    : PRESEEDED_CREW;

  return {
    crewMembers: initialCrew,
    selectedCrewId: null,
    isDrawerOpen: false,
    activeFilter: 'all',

    // Crew CRUD
    addCrewMember: (crew) => {
      set((state) => {
        const id = 'crew_' + Math.random().toString(36).substr(2, 9);
        const newMember: CrewMember = {
          ...crew,
          id,
          documents: []
        };
        const crewMembers = [...state.crewMembers, newMember];
        saveToStorage(crewMembers);
        return { crewMembers, selectedCrewId: id, isDrawerOpen: true };
      });
    },

    updateCrewMember: (id, updatedCrew) => {
      set((state) => {
        const crewMembers = state.crewMembers.map((member) =>
          member.id === id ? { ...member, ...updatedCrew } : member
        );
        saveToStorage(crewMembers);
        return { crewMembers };
      });
    },

    deleteCrewMember: (id) => {
      set((state) => {
        const crewMembers = state.crewMembers.filter((member) => member.id !== id);
        saveToStorage(crewMembers);
        
        let nextSelectedId = state.selectedCrewId;
        let nextIsDrawerOpen = state.isDrawerOpen;
        if (state.selectedCrewId === id) {
          nextSelectedId = null;
          nextIsDrawerOpen = false;
        }
        return { crewMembers, selectedCrewId: nextSelectedId, isDrawerOpen: nextIsDrawerOpen };
      });
    },

    // Documents Inside Crew CRUD
    addDocumentToCrew: (crewId, doc) => {
      set((state) => {
        const id = 'doc_' + Math.random().toString(36).substr(2, 9);
        const newDoc: CrewDocument = { ...doc, id };
        const crewMembers = state.crewMembers.map((member) => {
          if (member.id === crewId) {
            return {
              ...member,
              documents: [...member.documents, newDoc]
            };
          }
          return member;
        });
        saveToStorage(crewMembers);
        return { crewMembers };
      });
    },

    updateDocumentInCrew: (crewId, docId, updatedDoc) => {
      set((state) => {
        const crewMembers = state.crewMembers.map((member) => {
          if (member.id === crewId) {
            const documents = member.documents.map((d) =>
              d.id === docId ? { ...d, ...updatedDoc } : d
            );
            return { ...member, documents };
          }
          return member;
        });
        saveToStorage(crewMembers);
        return { crewMembers };
      });
    },

    deleteDocumentFromCrew: (crewId, docId) => {
      set((state) => {
        const crewMembers = state.crewMembers.map((member) => {
          if (member.id === crewId) {
            const documents = member.documents.filter((d) => d.id !== docId);
            return { ...member, documents };
          }
          return member;
        });
        saveToStorage(crewMembers);
        return { crewMembers };
      });
    },

    // View toggles
    setSelectedCrewId: (id) => set({ selectedCrewId: id }),
    setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
    setActiveFilter: (filter) => set({ activeFilter: filter }),
  };
});

