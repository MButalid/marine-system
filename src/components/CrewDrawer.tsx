import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useCrewStore, type CrewMember } from '../stores/crewStore';
import { useLookupStore } from '../stores/lookupStore';
import { useOrgStore } from '../stores/orgStore';
import { useAuthStore } from '../stores/authStore';
import { CrewDocsTable } from './CrewDocsTable';
import {
  DismissRegular,
  SaveRegular,
  DeleteRegular,
  LockClosedRegular,
  ImageRegular
} from '@fluentui/react-icons';

type TabType = 'personal' | 'documents';

interface CrewFormInputs {
  pin: string;
  fullName: string;
  birthdate: string;
  nationalityId: string;
  rankId: string;
  companyId: string;
  phone: string;
  personalIdNo: string;
  passportNo: string;
  passportExpiry: string;
  seamansBookNo: string;
  seamansBookExpiry: string;
  status: CrewMember['status'];
}

export const CrewDrawer: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const {
    isDrawerOpen,
    selectedCrewId,
    crewMembers,
    setDrawerOpen,
    addCrewMember,
    updateCrewMember,
    deleteCrewMember
  } = useCrewStore();

  const { ranks, nationalities } = useLookupStore();
  const { companies } = useOrgStore();

  const [activeTab, setActiveTab] = useState<TabType>('personal');
  const [photoBase64, setPhotoBase64] = useState<string>('');

  const selectedCrew = crewMembers.find((m) => m.id === selectedCrewId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CrewFormInputs>();

  // Synchronize form values when selection changes
  useEffect(() => {
    if (selectedCrewId && selectedCrew) {
      reset({
        pin: selectedCrew.pin,
        fullName: selectedCrew.fullName,
        birthdate: selectedCrew.birthdate,
        nationalityId: selectedCrew.nationalityId,
        rankId: selectedCrew.rankId,
        companyId: selectedCrew.companyId,
        phone: selectedCrew.phone,
        personalIdNo: selectedCrew.personalIdNo,
        passportNo: selectedCrew.passportNo,
        passportExpiry: selectedCrew.passportExpiry,
        seamansBookNo: selectedCrew.seamansBookNo,
        seamansBookExpiry: selectedCrew.seamansBookExpiry,
        status: selectedCrew.status,
      });
      setPhotoBase64(selectedCrew.photo || '');
    } else {
      // Creation Mode: Suggest next available PIN
      const pins = crewMembers.map((m) => parseInt(m.pin, 10)).filter((p) => !isNaN(p));
      const nextPin = pins.length > 0 ? Math.max(...pins) + 1 : 1000;

      reset({
        pin: String(nextPin),
        fullName: '',
        birthdate: '',
        nationalityId: nationalities[0]?.id || '',
        rankId: ranks[0]?.id || '',
        companyId: companies[0]?.id || '',
        phone: '',
        personalIdNo: '',
        passportNo: '',
        passportExpiry: '',
        seamansBookNo: '',
        seamansBookExpiry: '',
        status: 'active',
      });
      setPhotoBase64('');
    }
    setActiveTab('personal');
  }, [selectedCrewId, selectedCrew, reset, crewMembers, nationalities, ranks, companies]);

  // Handle Crew Profile Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.match('image.*')) {
        alert('Please select an image file (PNG/JPG).');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: CrewFormInputs) => {
    if (isReadOnly) return;

    const crewPayload = {
      pin: data.pin.trim(),
      photo: photoBase64,
      fullName: data.fullName.trim(),
      nationalityId: data.nationalityId,
      birthdate: data.birthdate,
      rankId: data.rankId,
      companyId: data.companyId,
      phone: data.phone.trim(),
      personalIdNo: data.personalIdNo.trim(),
      passportNo: data.passportNo.trim(),
      passportExpiry: data.passportExpiry,
      seamansBookNo: data.seamansBookNo.trim(),
      seamansBookExpiry: data.seamansBookExpiry,
      status: data.status,
    };

    if (selectedCrewId) {
      updateCrewMember(selectedCrewId, crewPayload);
    } else {
      // Check for PIN duplicates in creation mode
      if (crewMembers.some((m) => m.pin === crewPayload.pin)) {
        alert('This PIN is already assigned to another crew member.');
        return;
      }
      addCrewMember(crewPayload);
    }
    setDrawerOpen(false);
  };

  const handleDelete = () => {
    if (isReadOnly || !selectedCrewId) return;
    if (window.confirm('Are you sure you want to delete this crew record? This cannot be undone.')) {
      deleteCrewMember(selectedCrewId);
    }
  };

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 select-text">
      {/* Background overlay click closes drawer */}
      <div className="flex-1" onClick={() => setDrawerOpen(false)} />

      {/* Drawer Body */}
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-gray-300 transform transition-transform duration-200">
        
        {/* Header Bar */}
        <div className="bg-gray-100 px-5 py-3 border-b border-gray-300 flex items-center justify-between shrink-0 select-none">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              {selectedCrewId ? 'Crew Record Detail' : 'Create New Crew Record'}
            </span>
            <span className="text-sm font-bold text-gray-800 leading-tight">
              {selectedCrewId && selectedCrew ? selectedCrew.fullName : 'Enter Details Below'}
            </span>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-1 hover:bg-gray-250 text-gray-500 rounded-sm cursor-pointer"
            title="Close panel"
          >
            <DismissRegular className="h-5 w-5" />
          </button>
        </div>

        {/* Read-only Banner (Viewer Role) */}
        {isReadOnly && (
          <div className="px-5 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center space-x-2 shrink-0 select-none">
            <LockClosedRegular className="h-4 w-4 shrink-0 text-amber-600" />
            <span>🔒 Read-only Mode: You are logged in as a Viewer. Profile alterations are locked.</span>
          </div>
        )}

        {/* Navigation Sub-Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-200 px-4 shrink-0 select-none">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'personal'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Personal Details
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            disabled={!selectedCrewId}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              activeTab === 'documents'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
            title={!selectedCrewId ? 'Save new crew member details first to attach documents' : ''}
          >
            Documents & Certificates
          </button>
        </div>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'personal' ? (
            /* General Form Sheet */
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Photo & Basic Badge Grid */}
              <div className="flex items-center space-x-6 pb-4 border-b border-gray-200">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center shadow-inner">
                    {photoBase64 ? (
                      <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-gray-400 font-bold uppercase select-none">No Photo</span>
                    )}
                  </div>
                  
                  {!isReadOnly && (
                    <label className="absolute -bottom-1 -right-1 bg-white hover:bg-gray-100 border border-gray-300 p-1 rounded-full cursor-pointer shadow-sm">
                      <ImageRegular className="h-4 w-4 text-gray-600" />
                      <input
                        type="file"
                        accept="image/png, image/jpeg"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="flex-1 grid grid-cols-2 gap-4">
                  {/* PIN */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      PIN Code
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly || !!selectedCrewId} // Lock PIN after creation
                      {...register('pin', { required: 'PIN is required' })}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-400 font-mono"
                    />
                    {errors.pin && <p className="text-red-500 text-[10px] font-semibold">{errors.pin.message}</p>}
                  </div>

                  {/* Status */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      Operational Status
                    </label>
                    <select
                      disabled={isReadOnly}
                      {...register('status')}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary bg-white"
                    >
                      <option value="active">Active (Onboard)</option>
                      <option value="on_leave">On Leave</option>
                      <option value="signed_off">Signed Off</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Personal Info Grid */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="space-y-1 col-span-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Full Name
                  </label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    {...register('fullName', { required: 'Full name is required' })}
                    className="w-full border border-gray-300 px-2.5 py-1 text-xs focus:outline-none focus:border-primary font-semibold"
                    placeholder="e.g. Robert Mercer"
                  />
                  {errors.fullName && <p className="text-red-500 text-[10px] font-semibold">{errors.fullName.message}</p>}
                </div>

                {/* Birthdate */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Birthdate
                  </label>
                  <input
                    type="date"
                    disabled={isReadOnly}
                    {...register('birthdate', { required: 'Birthdate is required' })}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary"
                  />
                  {errors.birthdate && <p className="text-red-500 text-[10px] font-semibold">{errors.birthdate.message}</p>}
                </div>

                {/* Nationality */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Nationality (NAT)
                  </label>
                  <select
                    disabled={isReadOnly}
                    {...register('nationalityId', { required: true })}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary bg-white"
                  >
                    {nationalities.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.country} ({n.isoCode})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rank */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Assigned Rank
                  </label>
                  <select
                    disabled={isReadOnly}
                    {...register('rankId', { required: true })}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary bg-white"
                  >
                    {ranks.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Company / Pool */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Operations Company Pool
                  </label>
                  <select
                    disabled={isReadOnly}
                    {...register('companyId', { required: true })}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary bg-white"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    {...register('phone')}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary"
                    placeholder="e.g. +44 20 7946 0192"
                  />
                </div>

                {/* Personal ID Number */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                    Personal ID Number
                  </label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    {...register('personalIdNo')}
                    className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary font-mono"
                    placeholder="e.g. PH-22001A"
                  />
                </div>

              </div>

              {/* Travel Credentials Registry (Passport / Seaman's Book) */}
              <div className="pt-4 border-t border-gray-200 space-y-4">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest select-none">
                  Primary Maritime Travel Credentials
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Passport No */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      Passport Number
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly}
                      {...register('passportNo')}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary font-mono"
                      placeholder="e.g. PP-123456"
                    />
                  </div>

                  {/* Passport Expiry */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      Passport Expiration Date
                    </label>
                    <input
                      type="date"
                      disabled={isReadOnly}
                      {...register('passportExpiry')}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  {/* Seaman's Book No */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      Seaman's Book No
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly}
                      {...register('seamansBookNo')}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary font-mono"
                      placeholder="e.g. SB-123456"
                    />
                  </div>

                  {/* Seaman's Book Expiry */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                      Seaman's Book Expiration Date
                    </label>
                    <input
                      type="date"
                      disabled={isReadOnly}
                      {...register('seamansBookExpiry')}
                      className="w-full border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

              </div>

              {/* Drawer Footer Actions */}
              {!isReadOnly && (
                <div className="pt-6 border-t border-gray-200 flex items-center justify-between select-none">
                  {selectedCrewId ? (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 border border-red-300 bg-white hover:bg-red-50 text-red-600 text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <DeleteRegular className="h-4 w-4" />
                      <span>Delete Record</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <SaveRegular className="h-4 w-4" />
                    <span>Save Crew Profile</span>
                  </button>
                </div>
              )}

            </form>
          ) : (
            /* Documents & Certificates Sheet */
            selectedCrewId && <CrewDocsTable crewId={selectedCrewId} />
          )}
        </div>

      </div>
    </div>
  );
};
