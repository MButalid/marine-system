import { create } from 'zustand';

export interface Rank {
  id: string;
  name: string;
  category: 'deck' | 'engine' | 'catering' | 'other';
}

export interface Nationality {
  id: string;
  country: string;
  isoCode: string;
}

export interface Port {
  id: string;
  name: string;
  country: string;
  locode: string;
}

export interface DocumentType {
  id: string;
  name: string;
  expiryTracked: boolean;
  required: boolean;
}

export interface CertificateType {
  id: string;
  name: string;
  expiryTracked: boolean;
  required: boolean;
}

interface LookupState {
  ranks: Rank[];
  nationalities: Nationality[];
  ports: Port[];
  documentTypes: DocumentType[];
  certificateTypes: CertificateType[];

  // Ranks Actions
  addRank: (name: string, category: Rank['category']) => void;
  updateRank: (id: string, name: string, category: Rank['category']) => void;
  deleteRank: (id: string) => void;

  // Nationalities Actions
  addNationality: (country: string, isoCode: string) => void;
  updateNationality: (id: string, country: string, isoCode: string) => void;
  deleteNationality: (id: string) => void;

  // Ports Actions
  addPort: (name: string, country: string, locode: string) => void;
  updatePort: (id: string, name: string, country: string, locode: string) => void;
  deletePort: (id: string) => void;

  // Document Types Actions
  addDocumentType: (name: string, expiryTracked: boolean, required: boolean) => void;
  updateDocumentType: (id: string, name: string, expiryTracked: boolean, required: boolean) => void;
  deleteDocumentType: (id: string) => void;

  // Certificate Types Actions
  addCertificateType: (name: string, expiryTracked: boolean, required: boolean) => void;
  updateCertificateType: (id: string, name: string, expiryTracked: boolean, required: boolean) => void;
  deleteCertificateType: (id: string) => void;
}

// Pre-seeded maritime reference datasets
const PRESEEDED_RANKS: Rank[] = [
  { id: 'r1', name: 'Master / Captain', category: 'deck' },
  { id: 'r2', name: 'Chief Engineer', category: 'engine' },
  { id: 'r3', name: 'Chief Officer', category: 'deck' },
  { id: 'r4', name: 'Second Engineer', category: 'engine' },
  { id: 'r5', name: 'Able Seaman (AB)', category: 'deck' },
  { id: 'r6', name: 'Cook', category: 'catering' },
  { id: 'r7', name: 'Steward', category: 'catering' },
  { id: 'r8', name: 'Electrical Officer', category: 'engine' },
];

const PRESEEDED_NATIONALITIES: Nationality[] = [
  { id: 'n1', country: 'Philippines', isoCode: 'PH' },
  { id: 'n2', country: 'Norway', isoCode: 'NO' },
  { id: 'n3', country: 'Ukraine', isoCode: 'UA' },
  { id: 'n4', country: 'United Kingdom', isoCode: 'GB' },
  { id: 'n5', country: 'Poland', isoCode: 'PL' },
  { id: 'n6', country: 'India', isoCode: 'IN' },
  { id: 'n7', country: 'Croatia', isoCode: 'HR' },
];

const PRESEEDED_PORTS: Port[] = [
  { id: 'p1', name: 'Rotterdam', country: 'Netherlands', locode: 'NLRTM' },
  { id: 'p2', name: 'Singapore', country: 'Singapore', locode: 'SGSIN' },
  { id: 'p3', name: 'Houston', country: 'United States', locode: 'USHOU' },
  { id: 'p4', name: 'Bergen', country: 'Norway', locode: 'NOBGO' },
  { id: 'p5', name: 'Manila', country: 'Philippines', locode: 'PHMNL' },
  { id: 'p6', name: 'Hamburg', country: 'Germany', locode: 'DEHAM' },
];

const PRESEEDED_DOC_TYPES: DocumentType[] = [
  { id: 'd1', name: 'National Passport', expiryTracked: true, required: true },
  { id: 'd2', name: "Seaman's Book / CDC", expiryTracked: true, required: true },
  { id: 'd3', name: 'US C1/D Visa', expiryTracked: true, required: false },
  { id: 'd4', name: 'Schengen Visa', expiryTracked: true, required: false },
];

const PRESEEDED_CERT_TYPES: CertificateType[] = [
  { id: 'c1', name: 'STCW Certificate of Competency (CoC)', expiryTracked: true, required: true },
  { id: 'c2', name: 'ENG1 Medical Fitness Certificate', expiryTracked: true, required: true },
  { id: 'c3', name: 'GMDSS General Operator Certificate', expiryTracked: true, required: false },
  { id: 'c4', name: 'Basic Safety Training (BST)', expiryTracked: true, required: true },
  { id: 'c5', name: 'Ship Security Officer (SSO)', expiryTracked: true, required: false },
];

export const useLookupStore = create<LookupState>((set) => {
  const saved = localStorage.getItem('adonis_lookup_settings');
  const parsed = saved ? JSON.parse(saved) : null;

  const initialRanks = parsed && Array.isArray(parsed.ranks) && parsed.ranks.length > 0 ? parsed.ranks : PRESEEDED_RANKS;
  const initialNationalities = parsed && Array.isArray(parsed.nationalities) && parsed.nationalities.length > 0 ? parsed.nationalities : PRESEEDED_NATIONALITIES;
  const initialPorts = parsed && Array.isArray(parsed.ports) && parsed.ports.length > 0 ? parsed.ports : PRESEEDED_PORTS;
  const initialDocumentTypes = parsed && Array.isArray(parsed.documentTypes) && parsed.documentTypes.length > 0 ? parsed.documentTypes : PRESEEDED_DOC_TYPES;
  const initialCertificateTypes = parsed && Array.isArray(parsed.certificateTypes) && parsed.certificateTypes.length > 0 ? parsed.certificateTypes : PRESEEDED_CERT_TYPES;

  const saveToStorage = (newState: Partial<LookupState>) => {
    set((state) => {
      const merged = { ...state, ...newState };
      localStorage.setItem('adonis_lookup_settings', JSON.stringify({
        ranks: merged.ranks,
        nationalities: merged.nationalities,
        ports: merged.ports,
        documentTypes: merged.documentTypes,
        certificateTypes: merged.certificateTypes,
      }));
      return newState;
    });
  };

  return {
    ranks: initialRanks,
    nationalities: initialNationalities,
    ports: initialPorts,
    documentTypes: initialDocumentTypes,
    certificateTypes: initialCertificateTypes,

    // Ranks CRUD
    addRank: (name, category) => {
      set((state) => {
        const id = 'r_' + Math.random().toString(36).substr(2, 9);
        const ranks = [...state.ranks, { id, name, category }];
        saveToStorage({ ranks });
        return {};
      });
    },
    updateRank: (id, name, category) => {
      set((state) => {
        const ranks = state.ranks.map((r) => r.id === id ? { ...r, name, category } : r);
        saveToStorage({ ranks });
        return {};
      });
    },
    deleteRank: (id) => {
      set((state) => {
        const ranks = state.ranks.filter((r) => r.id !== id);
        saveToStorage({ ranks });
        return {};
      });
    },

    // Nationalities CRUD
    addNationality: (country, isoCode) => {
      set((state) => {
        const id = 'n_' + Math.random().toString(36).substr(2, 9);
        const nationalities = [...state.nationalities, { id, country, isoCode: isoCode.toUpperCase() }];
        saveToStorage({ nationalities });
        return {};
      });
    },
    updateNationality: (id, country, isoCode) => {
      set((state) => {
        const nationalities = state.nationalities.map((n) =>
          n.id === id ? { ...n, country, isoCode: isoCode.toUpperCase() } : n
        );
        saveToStorage({ nationalities });
        return {};
      });
    },
    deleteNationality: (id) => {
      set((state) => {
        const nationalities = state.nationalities.filter((n) => n.id !== id);
        saveToStorage({ nationalities });
        return {};
      });
    },

    // Ports CRUD
    addPort: (name, country, locode) => {
      set((state) => {
        const id = 'p_' + Math.random().toString(36).substr(2, 9);
        const ports = [...state.ports, { id, name, country, locode: locode.toUpperCase() }];
        saveToStorage({ ports });
        return {};
      });
    },
    updatePort: (id, name, country, locode) => {
      set((state) => {
        const ports = state.ports.map((p) =>
          p.id === id ? { ...p, name, country, locode: locode.toUpperCase() } : p
        );
        saveToStorage({ ports });
        return {};
      });
    },
    deletePort: (id) => {
      set((state) => {
        const ports = state.ports.filter((p) => p.id !== id);
        saveToStorage({ ports });
        return {};
      });
    },

    // Document Types CRUD
    addDocumentType: (name, expiryTracked, required) => {
      set((state) => {
        const id = 'd_' + Math.random().toString(36).substr(2, 9);
        const documentTypes = [...state.documentTypes, { id, name, expiryTracked, required }];
        saveToStorage({ documentTypes });
        return {};
      });
    },
    updateDocumentType: (id, name, expiryTracked, required) => {
      set((state) => {
        const documentTypes = state.documentTypes.map((d) =>
          d.id === id ? { ...d, name, expiryTracked, required } : d
        );
        saveToStorage({ documentTypes });
        return {};
      });
    },
    deleteDocumentType: (id) => {
      set((state) => {
        const documentTypes = state.documentTypes.filter((d) => d.id !== id);
        saveToStorage({ documentTypes });
        return {};
      });
    },

    // Certificate Types CRUD
    addCertificateType: (name, expiryTracked, required) => {
      set((state) => {
        const id = 'c_' + Math.random().toString(36).substr(2, 9);
        const certificateTypes = [...state.certificateTypes, { id, name, expiryTracked, required }];
        saveToStorage({ certificateTypes });
        return {};
      });
    },
    updateCertificateType: (id, name, expiryTracked, required) => {
      set((state) => {
        const certificateTypes = state.certificateTypes.map((c) =>
          c.id === id ? { ...c, name, expiryTracked, required } : c
        );
        saveToStorage({ certificateTypes });
        return {};
      });
    },
    deleteCertificateType: (id) => {
      set((state) => {
        const certificateTypes = state.certificateTypes.filter((c) => c.id !== id);
        saveToStorage({ certificateTypes });
        return {};
      });
    },
  };
});
