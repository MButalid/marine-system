import { create } from 'zustand';

export interface Company {
  id: string;
  name: string;
  poolType: 'crew' | 'vessel' | 'both';
}

export interface CurrencyRate {
  currency: string;
  rate: number; // rate vs base
}

interface OrgState {
  name: string;
  logo: string; // base64 or URL
  baseCurrency: string;
  currencyRates: CurrencyRate[];
  companies: Company[];
  
  updateOrgDetails: (name: string, logo: string, baseCurrency: string) => void;
  
  addCurrencyRate: (currency: string, rate: number) => void;
  updateCurrencyRate: (currency: string, rate: number) => void;
  deleteCurrencyRate: (currency: string) => void;
  
  addCompany: (name: string, poolType: 'crew' | 'vessel' | 'both') => void;
  updateCompany: (id: string, name: string, poolType: 'crew' | 'vessel' | 'both') => void;
  deleteCompany: (id: string) => void;
}

const DEFAULT_RATES: CurrencyRate[] = [
  { currency: 'EUR', rate: 0.92 },
  { currency: 'NOK', rate: 10.50 },
  { currency: 'PHP', rate: 58.20 },
  { currency: 'GBP', rate: 0.79 },
];

const DEFAULT_COMPANIES: Company[] = [
  { id: 'c1', name: 'Adonis Shipping Line Ltd', poolType: 'both' },
  { id: 'c2', name: 'Nordic Tankers AS', poolType: 'crew' },
  { id: 'c3', name: 'Oceanic Bulk Carriers Inc', poolType: 'vessel' },
];

// Pre-seeded SVG logo (clean modern anchor corporate shape) representing Adonis Shipping
const PRESEEDED_LOGO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 65" width="200" height="65"><rect width="200" height="65" fill="%23107c41" /><circle cx="40" cy="32" r="18" fill="white" opacity="0.15" /><path d="M40 18 C38 18 36 20 36 22 L36 25 L34 25 C32 25 31 26.5 31 28 C31 29.5 32 31 34 31 L36 31 L36 37 C36 39 34 40.5 32.5 40.5 C31 40.5 30 40 30 38.5 L28 38.5 C28 41 30 42.5 32.5 42.5 C36 42.5 38 40.5 38 37 L38 31 L42 31 L42 37 C42 40.5 44 42.5 47.5 42.5 C50 42.5 52 41 52 38.5 L50 38.5 C50 40 49 40.5 47.5 40.5 C46 40.5 44 39 44 37 L44 31 L46 31 C48 31 49 29.5 49 28 C49 26.5 48 25 46 25 L44 25 L44 22 C44 20 42 18 40 18 Z M40 22 C41 22 42 23 42 24 C42 25 41 26 40 26 C39 26 38 25 38 24 C38 23 39 22 40 22 Z" fill="white" /><text x="70" y="36" font-family="'IBM Plex Sans', sans-serif" font-weight="bold" font-size="20" fill="white">ADONIS</text><text x="70" y="50" font-family="'IBM Plex Sans', sans-serif" font-weight="500" font-size="9" fill="%23a3e635" letter-spacing="1">SHIPPING GROUP</text></svg>`;

export const useOrgStore = create<OrgState>((set) => {
  // Load from localstorage if available
  const savedState = localStorage.getItem('adonis_org_settings');
  const parsed = savedState ? JSON.parse(savedState) : null;

  const initialRates = parsed && Array.isArray(parsed.currencyRates) && parsed.currencyRates.length > 0 ? parsed.currencyRates : DEFAULT_RATES;
  const initialCompanies = parsed && Array.isArray(parsed.companies) && parsed.companies.length > 0 ? parsed.companies : DEFAULT_COMPANIES;

  return {
    name: parsed?.name || 'Adonis Shipping Group',
    logo: parsed?.logo || PRESEEDED_LOGO,
    baseCurrency: parsed?.baseCurrency || 'USD',
    currencyRates: initialRates,
    companies: initialCompanies,

    updateOrgDetails: (name, logo, baseCurrency) => {
      set((state) => {
        const newState = { ...state, name, logo, baseCurrency };
        localStorage.setItem('adonis_org_settings', JSON.stringify({
          name: newState.name,
          logo: newState.logo,
          baseCurrency: newState.baseCurrency,
          currencyRates: newState.currencyRates,
          companies: newState.companies,
        }));
        return newState;
      });
    },

    addCurrencyRate: (currency, rate) => {
      set((state) => {
        const currencyRates = [...state.currencyRates, { currency: currency.toUpperCase(), rate }];
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, currencyRates }));
        return { currencyRates };
      });
    },

    updateCurrencyRate: (currency, rate) => {
      set((state) => {
        const currencyRates = state.currencyRates.map((r) =>
          r.currency === currency ? { ...r, rate } : r
        );
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, currencyRates }));
        return { currencyRates };
      });
    },

    deleteCurrencyRate: (currency) => {
      set((state) => {
        const currencyRates = state.currencyRates.filter((r) => r.currency !== currency);
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, currencyRates }));
        return { currencyRates };
      });
    },

    addCompany: (name, poolType) => {
      set((state) => {
        const newCompany: Company = {
          id: 'c_' + Math.random().toString(36).substr(2, 9),
          name,
          poolType,
        };
        const companies = [...state.companies, newCompany];
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, companies }));
        return { companies };
      });
    },

    updateCompany: (id, name, poolType) => {
      set((state) => {
        const companies = state.companies.map((c) =>
          c.id === id ? { ...c, name, poolType } : c
        );
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, companies }));
        return { companies };
      });
    },

    deleteCompany: (id) => {
      set((state) => {
        const companies = state.companies.filter((c) => c.id !== id);
        localStorage.setItem('adonis_org_settings', JSON.stringify({ ...state, companies }));
        return { companies };
      });
    },
  };
});
