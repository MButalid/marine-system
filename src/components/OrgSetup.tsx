import React, { useState, useRef, useEffect } from 'react';
import { useOrgStore } from '../stores/orgStore';
import { useAuthStore } from '../stores/authStore';
import {
  SaveRegular,
  DeleteRegular,
  AddRegular,
  ArrowUploadRegular,
  LockClosedRegular,
  CheckmarkRegular,
  DismissRegular,
  BuildingMultipleRegular,
  MoneySettingsRegular,
  EditRegular
} from '@fluentui/react-icons';

type SubTab = 'profile' | 'currencies' | 'companies';

export const OrgSetup: React.FC = () => {
  const org = useOrgStore();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  const [activeSubTab, setActiveSubTab] = useState<SubTab>('profile');

  // ==========================================
  // PROFILE STATE & HANDLERS
  // ==========================================
  const [profileName, setProfileName] = useState(org.name);
  const [profileLogo, setProfileLogo] = useState(org.logo);
  const [profileCurrency, setProfileCurrency] = useState(org.baseCurrency);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if store updates
  useEffect(() => {
    setProfileName(org.name);
    setProfileLogo(org.logo);
    setProfileCurrency(org.baseCurrency);
  }, [org.name, org.logo, org.baseCurrency]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;

    // FileReader to convert to Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setProfileLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    org.updateOrgDetails(profileName, profileLogo, profileCurrency);
    setProfileSuccessMsg(true);
    setTimeout(() => setProfileSuccessMsg(false), 3000);
  };

  // ==========================================
  // CURRENCIES MATRIX STATE & HANDLERS
  // ==========================================
  const [newCurrCode, setNewCurrCode] = useState('');
  const [newCurrRate, setNewCurrRate] = useState('');
  const [editCurrCode, setEditCurrCode] = useState<string | null>(null);
  const [editCurrRateVal, setEditCurrRateVal] = useState('');

  const handleAddCurrency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newCurrCode || !newCurrRate) return;
    const rateVal = parseFloat(newCurrRate);
    if (isNaN(rateVal) || rateVal <= 0) return;
    
    org.addCurrencyRate(newCurrCode, rateVal);
    setNewCurrCode('');
    setNewCurrRate('');
  };

  const handleStartEditCurrency = (currency: string, currentRate: number) => {
    if (!isAdmin) return;
    setEditCurrCode(currency);
    setEditCurrRateVal(currentRate.toString());
  };

  const handleSaveCurrencyEdit = (currency: string) => {
    if (!isAdmin) return;
    const rateVal = parseFloat(editCurrRateVal);
    if (isNaN(rateVal) || rateVal <= 0) return;

    org.updateCurrencyRate(currency, rateVal);
    setEditCurrCode(null);
  };

  // ==========================================
  // COMPANY POOLS STATE & HANDLERS
  // ==========================================
  const [newCompName, setNewCompName] = useState('');
  const [newCompPool, setNewCompPool] = useState<'crew' | 'vessel' | 'both'>('both');
  const [editCompId, setEditCompId] = useState<string | null>(null);
  const [editCompName, setEditCompName] = useState('');
  const [editCompPool, setEditCompPool] = useState<'crew' | 'vessel' | 'both'>('both');

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newCompName) return;
    org.addCompany(newCompName, newCompPool);
    setNewCompName('');
    setNewCompPool('both');
  };

  const handleStartEditCompany = (id: string, name: string, poolType: 'crew' | 'vessel' | 'both') => {
    if (!isAdmin) return;
    setEditCompId(id);
    setEditCompName(name);
    setEditCompPool(poolType);
  };

  const handleSaveCompanyEdit = (id: string) => {
    if (!isAdmin || !editCompName) return;
    org.updateCompany(id, editCompName, editCompPool);
    setEditCompId(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white select-text">
      
      {/* 1. Header Banner & RBAC Warnings */}
      <div className="bg-gray-150 p-4 border-b border-gray-300 flex items-center justify-between select-none">
        <div>
          <h2 className="text-base font-bold text-gray-800 flex items-center space-x-2">
            <span>Enterprise System Settings</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Configure organization profiles, base currencies, exchange rates, and active fleets.</p>
        </div>

        {!isAdmin && (
          <div className="flex items-center space-x-2 bg-amber-50 border border-amber-300 text-amber-800 px-3 py-1.5 text-xs font-semibold shadow-sm animate-pulse">
            <LockClosedRegular className="h-4 w-4 text-amber-600" />
            <span>Read-only Mode (Viewer Access)</span>
          </div>
        )}
      </div>

      {/* 2. Sub-tab Selection */}
      <div className="flex bg-gray-50 border-b border-gray-300 px-4 select-none">
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`px-4 py-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
            activeSubTab === 'profile'
              ? 'border-primary text-primary font-bold bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          General Profile
        </button>
        <button
          onClick={() => setActiveSubTab('currencies')}
          className={`px-4 py-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
            activeSubTab === 'currencies'
              ? 'border-primary text-primary font-bold bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Exchange Rates Matrix
        </button>
        <button
          onClick={() => setActiveSubTab('companies')}
          className={`px-4 py-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
            activeSubTab === 'companies'
              ? 'border-primary text-primary font-bold bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Company Pools
        </button>
      </div>

      {/* 3. Panel Container */}
      <div className="flex-1 overflow-y-auto p-6 max-w-4xl w-full">
        
        {/* ================================================================ */}
        {/* PROFILE SUB-TAB PANEL */}
        {/* ================================================================ */}
        {activeSubTab === 'profile' && (
          <form onSubmit={saveProfile} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column: Form Details */}
              <div className="md:col-span-2 space-y-4">
                
                {/* Org Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    disabled={!isAdmin}
                    required
                    className="w-full border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                    placeholder="Enter corporate identity name"
                  />
                </div>

                {/* Base Currency */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Base Currency
                  </label>
                  <select
                    value={profileCurrency}
                    onChange={(e) => setProfileCurrency(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full border border-gray-300 px-3 py-2 bg-white text-sm text-gray-800 focus:border-primary focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="USD">USD - United States Dollar ($)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                    <option value="NOK">NOK - Norwegian Krone (kr)</option>
                    <option value="PHP">PHP - Philippine Peso (₱)</option>
                    <option value="GBP">GBP - British Pound Sterling (£)</option>
                  </select>
                </div>

              </div>

              {/* Right Column: Logo Box & Uploader */}
              <div className="flex flex-col items-center justify-start border border-gray-200 bg-gray-50 p-4 shadow-sm space-y-3">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">
                  Corporate Emblem Logo
                </span>
                
                {/* Constrained Box - Aspect ratio preserved, no stretch */}
                <div className="w-40 h-[52px] border border-gray-300 bg-white flex items-center justify-center overflow-hidden shadow-inner">
                  {profileLogo ? (
                    <img
                      src={profileLogo}
                      alt="Logo Preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400 font-semibold italic">No Logo Loaded</span>
                  )}
                </div>

                {isAdmin ? (
                  <div className="w-full text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleLogoUpload}
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 text-xs font-semibold text-gray-700 shadow-sm cursor-pointer"
                    >
                      <ArrowUploadRegular className="h-4 w-4 text-primary" />
                      <span>Change Emblem</span>
                    </button>
                    <span className="block text-[9px] text-gray-400 mt-1">
                      PNG/JPG. Min 160×52px recommended.
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-gray-400 italic">Logo modifications locked</span>
                )}

              </div>
            </div>

            {/* Profile Submit */}
            {isAdmin && (
              <div className="pt-4 border-t border-gray-200 flex items-center space-x-3">
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-5 text-xs shadow-sm flex items-center space-x-2 transition-colors cursor-pointer"
                >
                  <SaveRegular className="h-4 w-4" />
                  <span>Save Profile Settings</span>
                </button>

                {profileSuccessMsg && (
                  <span className="text-xs text-green-600 font-bold flex items-center space-x-1 animate-bounce">
                    <CheckmarkRegular className="h-4 w-4" />
                    <span>Settings updated successfully!</span>
                  </span>
                )}
              </div>
            )}

          </form>
        )}

        {/* ================================================================ */}
        {/* EXCHANGE RATES PANEL */}
        {/* ================================================================ */}
        {activeSubTab === 'currencies' && (
          <div className="space-y-6">
            
            {/* Header description */}
            <div className="p-3 bg-gray-50 border border-gray-200 text-xs text-gray-600 flex items-center space-x-2 select-none">
              <MoneySettingsRegular className="h-4 w-4 text-primary shrink-0" />
              <span>Base Currency: <strong className="text-gray-800">{org.baseCurrency}</strong>. Conversion rates define target currency rates vs base.</span>
            </div>

            {/* Matrix Table */}
            <div className="border border-gray-300 overflow-hidden shadow-sm">
              <table className="min-w-full text-xs text-left divide-y divide-gray-200 select-none">
                
                {/* THead */}
                <thead className="bg-gray-100 text-gray-600 font-bold">
                  <tr>
                    <th className="px-4 py-2.5 border-r border-gray-200">Target Currency</th>
                    <th className="px-4 py-2.5 border-r border-gray-200">Rate vs {org.baseCurrency}</th>
                    {isAdmin && <th className="px-4 py-2.5 text-center">Actions</th>}
                  </tr>
                </thead>

                {/* TBody */}
                <tbody className="divide-y divide-gray-200 bg-white">
                  {org.currencyRates.map((item, index) => {
                    const isEditing = editCurrCode === item.currency;
                    return (
                      <tr
                        key={item.currency}
                        className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                      >
                        {/* Target Currency */}
                        <td className="px-4 py-2 border-r border-gray-200 font-mono font-bold text-gray-800">
                          {item.currency}
                        </td>
                        
                        {/* Rate vs Base */}
                        <td className="px-4 py-2 border-r border-gray-200">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.0001"
                              value={editCurrRateVal}
                              onChange={(e) => setEditCurrRateVal(e.target.value)}
                              className="border border-primary px-2 py-0.5 w-32 focus:outline-none"
                            />
                          ) : (
                            <span className="font-mono">{item.rate.toFixed(4)}</span>
                          )}
                        </td>

                        {/* Actions */}
                        {isAdmin && (
                          <td className="px-4 py-2 text-center select-none">
                            {isEditing ? (
                              <div className="flex items-center justify-center space-x-1">
                                <button
                                  onClick={() => handleSaveCurrencyEdit(item.currency)}
                                  className="p-1 text-green-600 hover:bg-green-50 rounded-sm cursor-pointer"
                                  title="Save changes"
                                >
                                  <CheckmarkRegular className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => setEditCurrCode(null)}
                                  className="p-1 text-gray-500 hover:bg-gray-200 rounded-sm cursor-pointer"
                                  title="Cancel edit"
                                >
                                  <DismissRegular className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center space-x-2">
                                <button
                                  onClick={() => handleStartEditCurrency(item.currency, item.rate)}
                                  className="p-1 text-gray-600 hover:bg-gray-200 rounded-sm cursor-pointer"
                                  title="Edit rate"
                                >
                                  <EditRegular className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => org.deleteCurrencyRate(item.currency)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                                  title="Delete currency"
                                >
                                  <DeleteRegular className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}

                  {org.currencyRates.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 3 : 2} className="px-4 py-6 text-center text-gray-400 italic">
                        No conversion rates active in this database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Add Currency Section (Admin Only) */}
            {isAdmin && (
              <form onSubmit={handleAddCurrency} className="bg-gray-50 border border-gray-300 p-4 shadow-inner space-y-4">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block select-none">
                  Add Conversion Currency
                </span>
                
                <div className="flex flex-col sm:flex-row items-end space-y-3 sm:space-y-0 sm:space-x-3">
                  <div className="space-y-1 flex-1">
                    <label className="block text-[10px] text-gray-500 select-none">Currency Code (ISO)</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={newCurrCode}
                      onChange={(e) => setNewCurrCode(e.target.value.toUpperCase())}
                      placeholder="e.g. CAD, JPY"
                      required
                      className="w-full border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 flex-1">
                    <label className="block text-[10px] text-gray-500 select-none">Rate vs {org.baseCurrency}</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={newCurrRate}
                      onChange={(e) => setNewCurrRate(e.target.value)}
                      placeholder="e.g. 1.3620"
                      required
                      className="w-full border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-dark text-white font-bold py-1.5 px-4 text-xs shadow-sm flex items-center space-x-1.5 transition-colors cursor-pointer select-none"
                  >
                    <AddRegular className="h-4 w-4" />
                    <span>Add Rate</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

        {/* ================================================================ */}
        {/* COMPANY POOLS PANEL */}
        {/* ================================================================ */}
        {activeSubTab === 'companies' && (
          <div className="space-y-6">
            
            {/* Description banner */}
            <div className="p-3 bg-gray-50 border border-gray-200 text-xs text-gray-600 flex items-center space-x-2 select-none">
              <BuildingMultipleRegular className="h-4 w-4 text-primary shrink-0" />
              <span>Define distinct corporate entity company pools for crew assignments and structural organization.</span>
            </div>

            {/* Grid Table */}
            <div className="border border-gray-300 overflow-hidden shadow-sm">
              <table className="min-w-full text-xs text-left divide-y divide-gray-200 select-none">
                
                <thead className="bg-gray-100 text-gray-600 font-bold">
                  <tr>
                    <th className="px-4 py-2.5 border-r border-gray-200">Company Identity</th>
                    <th className="px-4 py-2.5 border-r border-gray-200">Assignment Pool Type</th>
                    {isAdmin && <th className="px-4 py-2.5 text-center">Actions</th>}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                  {org.companies.map((comp, index) => {
                    const isEditing = editCompId === comp.id;
                    const poolTypeLabels = {
                      crew: 'Crew Pool Only',
                      vessel: 'Vessel Pool Only',
                      both: 'Combined (Crew & Vessel)',
                    };
                    return (
                      <tr
                        key={comp.id}
                        className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                      >
                        {/* Company Name */}
                        <td className="px-4 py-2 border-r border-gray-200">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editCompName}
                              onChange={(e) => setEditCompName(e.target.value)}
                              className="border border-primary px-2 py-0.5 w-full max-w-sm focus:outline-none"
                            />
                          ) : (
                            <span className="font-semibold text-gray-800 select-text">{comp.name}</span>
                          )}
                        </td>

                        {/* Pool Type */}
                        <td className="px-4 py-2 border-r border-gray-200">
                          {isEditing ? (
                            <select
                              value={editCompPool}
                              onChange={(e) => setEditCompPool(e.target.value as any)}
                              className="border border-primary px-1 py-0.5 focus:outline-none bg-white text-xs"
                            >
                              <option value="crew">Crew Pool Only</option>
                              <option value="vessel">Vessel Pool Only</option>
                              <option value="both">Combined (Crew & Vessel)</option>
                            </select>
                          ) : (
                            <span className="capitalize">{poolTypeLabels[comp.poolType]}</span>
                          )}
                        </td>

                        {/* Actions */}
                        {isAdmin && (
                          <td className="px-4 py-2 text-center">
                            {isEditing ? (
                              <div className="flex items-center justify-center space-x-1">
                                <button
                                  onClick={() => handleSaveCompanyEdit(comp.id)}
                                  className="p-1 text-green-600 hover:bg-green-50 rounded-sm cursor-pointer"
                                  title="Save company"
                                >
                                  <CheckmarkRegular className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => setEditCompId(null)}
                                  className="p-1 text-gray-500 hover:bg-gray-200 rounded-sm cursor-pointer"
                                  title="Cancel"
                                >
                                  <DismissRegular className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center space-x-2">
                                <button
                                  onClick={() => handleStartEditCompany(comp.id, comp.name, comp.poolType)}
                                  className="p-1 text-gray-600 hover:bg-gray-200 rounded-sm cursor-pointer"
                                  title="Edit company"
                                >
                                  <EditRegular className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => org.deleteCompany(comp.id)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                                  title="Delete company"
                                >
                                  <DeleteRegular className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}

                  {org.companies.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 3 : 2} className="px-4 py-6 text-center text-gray-400 italic">
                        No corporate pools defined.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Add Company Section (Admin Only) */}
            {isAdmin && (
              <form onSubmit={handleAddCompany} className="bg-gray-50 border border-gray-300 p-4 shadow-inner space-y-4">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block select-none">
                  Add Corporate Company Pool
                </span>
                
                <div className="flex flex-col sm:flex-row items-end space-y-3 sm:space-y-0 sm:space-x-3">
                  <div className="space-y-1 flex-1">
                    <label className="block text-[10px] text-gray-500 select-none">Company Name</label>
                    <input
                      type="text"
                      value={newCompName}
                      onChange={(e) => setNewCompName(e.target.value)}
                      placeholder="e.g. Star Ocean Transports"
                      required
                      className="w-full border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 flex-1">
                    <label className="block text-[10px] text-gray-500 select-none">Pool Classification</label>
                    <select
                      value={newCompPool}
                      onChange={(e) => setNewCompPool(e.target.value as any)}
                      className="w-full border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-800 focus:border-primary focus:outline-none"
                    >
                      <option value="crew">Crew Pool Only</option>
                      <option value="vessel">Vessel Pool Only</option>
                      <option value="both">Combined (Crew & Vessel)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-dark text-white font-bold py-1.5 px-4 text-xs shadow-sm flex items-center space-x-1.5 transition-colors cursor-pointer select-none"
                  >
                    <AddRegular className="h-4 w-4" />
                    <span>Add Company</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
