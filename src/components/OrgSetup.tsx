import React, { useState, useEffect } from 'react';
import { useOrgStore, type Company } from '../stores/orgStore';
import { useAuthStore } from '../stores/authStore';
import {
  SaveRegular,
  DeleteRegular,
  AddRegular,
  ImageRegular,
  CheckmarkRegular,
  DismissRegular,
  LockClosedRegular
} from '@fluentui/react-icons';

export const OrgSetup: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  // Org details state
  const {
    name,
    logo,
    baseCurrency,
    currencyRates,
    companies,
    updateOrgDetails,
    addCurrencyRate,
    updateCurrencyRate,
    deleteCurrencyRate,
    addCompany,
    updateCompany,
    deleteCompany
  } = useOrgStore();

  const [localName, setLocalName] = useState(name);
  const [localLogo, setLocalLogo] = useState(logo);
  const [localBaseCurrency, setLocalBaseCurrency] = useState(baseCurrency);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync local state when store changes
  useEffect(() => {
    setLocalName(name);
    setLocalLogo(logo);
    setLocalBaseCurrency(baseCurrency);
  }, [name, logo, baseCurrency]);

  // Exchange rates inline editing state
  const [newCurrency, setNewCurrency] = useState('');
  const [newRate, setNewRate] = useState<number | ''>('');
  const [editingCurrency, setEditingCurrency] = useState<string | null>(null);
  const [editingRateValue, setEditingRateValue] = useState<number | ''>('');

  // Companies inline editing state
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyPool, setNewCompanyPool] = useState<'crew' | 'vessel' | 'both'>('both');
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editingCompanyName, setEditingCompanyName] = useState('');
  const [editingCompanyPool, setEditingCompanyPool] = useState<'crew' | 'vessel' | 'both'>('both');

  // Handle Logo Upload to Base64
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.match('image.*')) {
        alert('Please select an image file (PNG/JPG).');
        return;
      }
      // Read as base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLocalLogo(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    updateOrgDetails(localName, localLogo, localBaseCurrency);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Currency Actions
  const handleAddRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newCurrency || newRate === '') return;
    
    // Check if duplicate
    if (currencyRates.some((r) => r.currency === newCurrency.toUpperCase())) {
      alert('This currency rate is already defined.');
      return;
    }

    addCurrencyRate(newCurrency.toUpperCase(), Number(newRate));
    setNewCurrency('');
    setNewRate('');
  };

  const startEditingRate = (currency: string, currentRate: number) => {
    if (isReadOnly) return;
    setEditingCurrency(currency);
    setEditingRateValue(currentRate);
  };

  const saveEditedRate = (currency: string) => {
    if (isReadOnly || editingRateValue === '') return;
    updateCurrencyRate(currency, Number(editingRateValue));
    setEditingCurrency(null);
    setEditingRateValue('');
  };

  // Company Actions
  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newCompanyName) return;
    addCompany(newCompanyName, newCompanyPool);
    setNewCompanyName('');
    setNewCompanyPool('both');
  };

  const startEditingCompany = (company: Company) => {
    if (isReadOnly) return;
    setEditingCompanyId(company.id);
    setEditingCompanyName(company.name);
    setEditingCompanyPool(company.poolType);
  };

  const saveEditedCompany = (id: string) => {
    if (isReadOnly || !editingCompanyName) return;
    updateCompany(id, editingCompanyName, editingCompanyPool);
    setEditingCompanyId(null);
    setEditingCompanyName('');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6 select-text">
      
      {/* Viewer Lockout Banner */}
      {isReadOnly && (
        <div className="p-3 bg-amber-50 border-l-4 border-amber-500 text-amber-800 text-xs font-semibold flex items-center space-x-2.5 shadow-sm">
          <LockClosedRegular className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Read-only Mode: You are logged in as a Viewer. Setup modifications and action cells are disabled.</span>
        </div>
      )}

      {/* Main Grid: General Profile & Exchange Rates side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: General Profile (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-300 shadow-sm flex flex-col">
          <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider flex items-center justify-between">
            <span>General Corporate Profile</span>
            {saveSuccess && (
              <span className="text-green-600 normal-case font-semibold text-[11px] animate-pulse">
                ✓ Saved successfully!
              </span>
            )}
          </div>
          <form onSubmit={handleProfileSave} className="p-5 space-y-4">
            {/* Org Name */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                Organization Name
              </label>
              <input
                type="text"
                disabled={isReadOnly}
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                required
                className="w-full border border-gray-300 px-3 py-1.5 text-sm text-gray-800 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                placeholder="Enter organization name"
              />
            </div>

            {/* Base Currency */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                Base Accounting Currency
              </label>
              <select
                disabled={isReadOnly}
                value={localBaseCurrency}
                onChange={(e) => setLocalBaseCurrency(e.target.value)}
                className="w-full border border-gray-300 px-3 py-1.5 text-sm text-gray-800 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="NOK">NOK - Norwegian Krone (kr)</option>
                <option value="PHP">PHP - Philippine Peso (₱)</option>
                <option value="GBP">GBP - British Pound (£)</option>
              </select>
            </div>

            {/* Logo Uploader */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                Corporate Logo
              </label>
              
              {/* Logo Preview box */}
              <div className="flex items-center space-x-4">
                <div className="w-40 h-[52px] border border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden shadow-inner">
                  {localLogo ? (
                    <img src={localLogo} alt="Corporate Logo Preview" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">No Logo</span>
                  )}
                </div>

                {!isReadOnly && (
                  <div className="flex-1 flex flex-col justify-center space-y-1">
                    <label className="inline-flex items-center space-x-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold px-3 py-1.5 border border-gray-300 text-xs cursor-pointer shadow-sm w-fit transition-colors">
                      <ImageRegular className="h-4 w-4" />
                      <span>Upload Logo</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[10px] text-gray-400 leading-normal">
                      PNG/JPG. Recommended min. 160×52px. Aspect preserved.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Save Button */}
            {!isReadOnly && (
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <SaveRegular className="h-4 w-4" />
                  <span>Save Organization Profile</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right Side: Exchange Rates Matrix (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-300 shadow-sm flex flex-col">
          <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider">
            Exchange Rates vs {localBaseCurrency}
          </div>
          
          <div className="p-5 space-y-4">
            {/* Rates Table */}
            <div className="border border-gray-200 overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    <th className="px-4 py-2 w-1/3">Target Currency</th>
                    <th className="px-4 py-2 w-1/3">Rate vs 1.00 {localBaseCurrency}</th>
                    {!isReadOnly && <th className="px-4 py-2 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {currencyRates.map((rateObj) => {
                    const isEditing = editingCurrency === rateObj.currency;
                    return (
                      <tr key={rateObj.currency} className="hover:bg-gray-50">
                        <td className="px-4 py-2 font-mono font-bold text-gray-700 text-sm">
                          {rateObj.currency}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-800">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.0001"
                              value={editingRateValue}
                              onChange={(e) => setEditingRateValue(e.target.value === '' ? '' : Number(e.target.value))}
                              className="border border-gray-300 px-2 py-0.5 w-28 focus:outline-none focus:border-primary font-mono text-sm"
                              required
                            />
                          ) : (
                            <span className="font-mono">{rateObj.rate.toFixed(4)}</span>
                          )}
                        </td>
                        {!isReadOnly && (
                          <td className="px-4 py-2 text-right space-x-2">
                            {isEditing ? (
                              <>
                                <button
                                  onClick={() => saveEditedRate(rateObj.currency)}
                                  className="text-green-600 hover:text-green-800 p-0.5 cursor-pointer"
                                  title="Save Rate"
                                >
                                  <CheckmarkRegular className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => setEditingCurrency(null)}
                                  className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                                  title="Cancel"
                                >
                                  <DismissRegular className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => startEditingRate(rateObj.currency, rateObj.rate)}
                                  className="text-primary hover:text-primary-dark cursor-pointer text-[11px] font-semibold"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteCurrencyRate(rateObj.currency)}
                                  className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer align-middle"
                                  title="Delete Currency"
                                >
                                  <DeleteRegular className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {currencyRates.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-4 text-center text-gray-400 italic">
                        No conversion rates defined.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Add Rate Box */}
            {!isReadOnly && (
              <form onSubmit={handleAddRate} className="bg-gray-50 border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
                <div className="space-y-1">
                  <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                    Currency Code
                  </span>
                  <input
                    type="text"
                    maxLength={3}
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    placeholder="e.g. CAD"
                    required
                    className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary uppercase font-mono w-24"
                  />
                </div>
                <div className="space-y-1">
                  <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                    Rate vs Base
                  </span>
                  <input
                    type="number"
                    step="0.0001"
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 1.3620"
                    required
                    className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary font-mono w-28"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center space-x-1 cursor-pointer h-7"
                >
                  <AddRegular className="h-3.5 w-3.5" />
                  <span>Add Currency</span>
                </button>
              </form>
            )}
          </div>
        </div>

      </div>

      {/* 3. Company Pools Section (Bottom block) */}
      <div className="bg-white border border-gray-300 shadow-sm flex flex-col">
        <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider">
          Company Pools & Operations
        </div>
        
        <div className="p-5 space-y-4">
          <div className="border border-gray-200 overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <th className="px-4 py-2 w-1/2">Company Name</th>
                  <th className="px-4 py-2 w-1/4">Operations Pool Type</th>
                  {!isReadOnly && <th className="px-4 py-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {companies.map((company) => {
                  const isEditing = editingCompanyId === company.id;
                  return (
                    <tr key={company.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm text-gray-800">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingCompanyName}
                            onChange={(e) => setEditingCompanyName(e.target.value)}
                            className="border border-gray-300 px-2 py-0.5 w-full max-w-md focus:outline-none focus:border-primary text-sm font-semibold"
                            required
                          />
                        ) : (
                          <span className="font-semibold">{company.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {isEditing ? (
                          <select
                            value={editingCompanyPool}
                            onChange={(e) => setEditingCompanyPool(e.target.value as 'crew' | 'vessel' | 'both')}
                            className="border border-gray-300 px-2 py-0.5 focus:outline-none focus:border-primary text-xs"
                          >
                            <option value="crew">Crew Pool Only</option>
                            <option value="vessel">Vessel Pool Only</option>
                            <option value="both">Both (Crew & Vessel)</option>
                          </select>
                        ) : (
                          <span className={`px-2 py-0.5 border text-[10px] font-bold uppercase ${
                            company.poolType === 'crew'
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : company.poolType === 'vessel'
                              ? 'bg-orange-50 border-orange-200 text-orange-700'
                              : 'bg-green-50 border-green-200 text-green-700'
                          }`}>
                            {company.poolType}
                          </span>
                        )}
                      </td>
                      {!isReadOnly && (
                        <td className="px-4 py-2 text-right space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => saveEditedCompany(company.id)}
                                className="text-green-600 hover:text-green-800 p-0.5 cursor-pointer"
                                title="Save Company"
                              >
                                <CheckmarkRegular className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setEditingCompanyId(null)}
                                className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                                title="Cancel"
                              >
                                <DismissRegular className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => startEditingCompany(company)}
                                className="text-primary hover:text-primary-dark cursor-pointer text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteCompany(company.id)}
                                className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer align-middle"
                                title="Delete Company"
                              >
                                <DeleteRegular className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
                {companies.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-gray-400 italic">
                      No companies defined.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Add Company Box */}
          {!isReadOnly && (
            <form onSubmit={handleAddCompany} className="bg-gray-50 border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
              <div className="space-y-1 flex-1 min-w-[200px]">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Company Name
                </span>
                <input
                  type="text"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="e.g. Pacific Ship Management Ltd"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-full"
                />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Operations Pool Type
                </span>
                <select
                  value={newCompanyPool}
                  onChange={(e) => setNewCompanyPool(e.target.value as 'crew' | 'vessel' | 'both')}
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-40"
                >
                  <option value="crew">Crew Pool Only</option>
                  <option value="vessel">Vessel Pool Only</option>
                  <option value="both">Both (Crew & Vessel)</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center space-x-1 cursor-pointer h-7"
              >
                <AddRegular className="h-3.5 w-3.5" />
                <span>Add Company</span>
              </button>
            </form>
          )}
        </div>
      </div>

    </div>
  );
};
