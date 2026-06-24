import React, { useState } from 'react';
import { useCrewChangeStore, type CrewChangeRecord } from '../stores/crewChangeStore';
import { useCrewStore } from '../stores/crewStore';
import { useOrgStore } from '../stores/orgStore';
import { useLookupStore } from '../stores/lookupStore';
import { useAuthStore } from '../stores/authStore';
import {
  AddRegular,
  SaveRegular,
  DeleteRegular,
  DismissRegular,
  InfoRegular,
  ChevronCircleUpRegular,
  ChevronCircleDownRegular,
  AirplaneRegular,
  EditRegular
} from '@fluentui/react-icons';

// Local date helpers
const getLocalYYYYMMDD = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const CrewChange: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const { crewChanges, activeSubTab, addCrewChange, updateCrewChange, deleteCrewChange, setActiveSubTab } = useCrewChangeStore();
  const { crewMembers } = useCrewStore();
  const { companies } = useOrgStore();
  const { ports, ranks } = useLookupStore();

  // State for Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChange, setEditingChange] = useState<CrewChangeRecord | null>(null);

  // Form Fields State
  const [formCrewId, setFormCrewId] = useState('');
  const [formCompanyId, setFormCompanyId] = useState('');
  const [formType, setFormType] = useState<CrewChangeRecord['type']>('sign_on');
  const [formDate, setFormDate] = useState('');
  const [formPortId, setFormPortId] = useState('');
  const [formStatus, setFormStatus] = useState<CrewChangeRecord['status']>('scheduled');
  const [formFlightDetails, setFormFlightDetails] = useState('');
  const [formTravelAgent, setFormTravelAgent] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenAddModal = () => {
    if (isReadOnly) return;
    setEditingChange(null);
    setFormCrewId(crewMembers[0]?.id || '');
    setFormCompanyId(companies[0]?.id || '');
    setFormType('sign_on');
    setFormDate(getLocalYYYYMMDD());
    setFormPortId(ports[0]?.id || '');
    setFormStatus('scheduled');
    setFormFlightDetails('');
    setFormTravelAgent('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record: CrewChangeRecord) => {
    setEditingChange(record);
    setFormCrewId(record.crewId);
    setFormCompanyId(record.companyId);
    setFormType(record.type);
    setFormDate(record.date);
    setFormPortId(record.portId);
    setFormStatus(record.status);
    setFormFlightDetails(record.flightDetails);
    setFormTravelAgent(record.travelAgent);
    setFormNotes(record.notes);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formCrewId || !formCompanyId || !formDate || !formPortId) {
      alert('Please complete all required fields.');
      return;
    }

    const payload = {
      crewId: formCrewId,
      companyId: formCompanyId,
      type: formType,
      date: formDate,
      portId: formPortId,
      status: formStatus,
      flightDetails: formFlightDetails,
      travelAgent: formTravelAgent,
      notes: formNotes
    };

    if (editingChange) {
      updateCrewChange(editingChange.id, payload);
    } else {
      addCrewChange(payload);
    }

    setIsModalOpen(false);
    setEditingChange(null);
  };

  const handleDelete = () => {
    if (editingChange && window.confirm('Are you sure you want to delete this crew change entry?')) {
      deleteCrewChange(editingChange.id);
      setIsModalOpen(false);
      setEditingChange(null);
    }
  };

  // Helpers to resolve ID entities to display names
  const getCrewName = (id: string) => crewMembers.find((m) => m.id === id)?.fullName || 'Unknown Crew';
  const getCrewRank = (id: string) => {
    const crew = crewMembers.find((m) => m.id === id);
    if (!crew) return '';
    return ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank';
  };
  const getCompanyName = (id: string) => companies.find((c) => c.id === id)?.name || 'Unknown Pool';
  const getPortName = (id: string) => ports.find((p) => p.id === id)?.name || 'Unknown Port';

  return (
    <div className="flex-1 flex flex-col h-full bg-white select-text">
      
      {/* Dense Sub-bar Menu & Actions */}
      <div className="h-10 px-3 bg-gray-100 border-b border-gray-300 flex items-center justify-between select-none shrink-0">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 items-end h-full">
          <button
            onClick={() => setActiveSubTab('scheduler')}
            className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'scheduler'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Sign-On / Sign-Off Scheduler
          </button>
          <button
            onClick={() => setActiveSubTab('travel')}
            className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'travel'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Travel & Flight Logistics
          </button>
        </div>

        {/* Action Button */}
        <div className="flex items-center space-x-3 text-xs">
          <span className="text-gray-500">Records count: <strong className="text-gray-800">{crewChanges.length}</strong></span>
          {!isReadOnly && (
            <button
              onClick={handleOpenAddModal}
              className="flex items-center space-x-1 px-2.5 py-1 bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <AddRegular className="h-3.5 w-3.5" />
              <span>Add Event</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Table Container */}
      <div className="flex-1 overflow-auto p-3">
        
        {/* 1. Scheduler Grid Table View */}
        {activeSubTab === 'scheduler' && (
          <div className="border border-gray-300 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead className="bg-gray-100 text-gray-600 font-semibold uppercase tracking-wider text-[10px] select-none">
                <tr>
                  <th className="px-4 py-2 border-r border-gray-200">Crew Member</th>
                  <th className="px-4 py-2 border-r border-gray-200">Rank</th>
                  <th className="px-4 py-2 border-r border-gray-200">Vessel Pool</th>
                  <th className="px-4 py-2 border-r border-gray-200 text-center">Type</th>
                  <th className="px-4 py-2 border-r border-gray-200">Date</th>
                  <th className="px-4 py-2 border-r border-gray-200">Port</th>
                  <th className="px-4 py-2 border-r border-gray-200 text-center">Status</th>
                  <th className="px-4 py-2 text-center w-16">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {crewChanges.map((rec) => {
                  let statusClass = 'bg-blue-50 border-blue-200 text-blue-700';
                  if (rec.status === 'completed') statusClass = 'bg-green-50 border-green-200 text-green-700';
                  if (rec.status === 'cancelled') statusClass = 'bg-red-50 border-red-200 text-red-700';

                  return (
                    <tr key={rec.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-2 border-r border-gray-200 font-semibold text-gray-800 truncate max-w-[150px]">
                        {getCrewName(rec.crewId)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-gray-500 truncate max-w-[120px]">
                        {getCrewRank(rec.crewId)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-gray-600 truncate max-w-[160px]">
                        {getCompanyName(rec.companyId)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-center select-none">
                        {rec.type === 'sign_on' ? (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide bg-emerald-50 border-emerald-200 text-emerald-700">
                            <ChevronCircleUpRegular className="h-3 w-3 mr-1 shrink-0 text-emerald-600" />
                            Sign-On
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide bg-orange-50 border-orange-200 text-orange-700">
                            <ChevronCircleDownRegular className="h-3 w-3 mr-1 shrink-0 text-orange-600" />
                            Sign-Off
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-gray-700 font-medium">
                        {rec.date}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-gray-700 font-medium">
                        {getPortName(rec.portId)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 text-center select-none">
                        <span className={`px-2 py-0.5 border text-[10px] font-bold uppercase tracking-wide ${statusClass}`}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="px-4 py-1.5 text-center">
                        <button
                          onClick={() => handleOpenEditModal(rec)}
                          className="p-1 hover:bg-gray-200 text-primary hover:text-primary-dark rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                          title="Edit event details"
                        >
                          <EditRegular className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {crewChanges.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-xs text-gray-400 italic">
                      No crew change events scheduled.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. Travel & Flight Logistics View */}
        {activeSubTab === 'travel' && (
          <div className="border border-gray-300 shadow-sm overflow-hidden animate-fade-in">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead className="bg-gray-100 text-gray-600 font-semibold uppercase tracking-wider text-[10px] select-none">
                <tr>
                  <th className="px-4 py-2 border-r border-gray-200">Crew Member</th>
                  <th className="px-4 py-2 border-r border-gray-200">Date</th>
                  <th className="px-4 py-2 border-r border-gray-200 text-center">Type</th>
                  <th className="px-4 py-2 border-r border-gray-200">Port</th>
                  <th className="px-4 py-2 border-r border-gray-200">Flight Details</th>
                  <th className="px-4 py-2 border-r border-gray-200">Travel Agent</th>
                  <th className="px-4 py-2 border-r border-gray-200">Travel Notes</th>
                  <th className="px-4 py-2 text-center w-16">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {crewChanges.map((rec) => (
                  <tr key={rec.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-2 border-r border-gray-200 font-semibold text-gray-805 truncate max-w-[150px]">
                      {getCrewName(rec.crewId)}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-gray-700 font-medium">
                      {rec.date}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-center select-none">
                      {rec.type === 'sign_on' ? (
                        <span className="text-[10px] font-bold text-emerald-700">SIGN-ON</span>
                      ) : (
                        <span className="text-[10px] font-bold text-orange-700">SIGN-OFF</span>
                      )}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-gray-700">
                      {getPortName(rec.portId)}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-gray-600 max-w-[240px] truncate" title={rec.flightDetails}>
                      {rec.flightDetails ? (
                        <span className="flex items-center font-medium">
                          <AirplaneRegular className="h-3.5 w-3.5 mr-1 shrink-0 text-blue-500" />
                          <span className="truncate">{rec.flightDetails}</span>
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">No flight details logged</span>
                      )}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-gray-500 truncate max-w-[140px]" title={rec.travelAgent}>
                      {rec.travelAgent || <span className="text-gray-400 italic">—</span>}
                    </td>
                    <td className="px-4 py-2 border-r border-gray-200 text-gray-500 truncate max-w-[200px]" title={rec.notes}>
                      {rec.notes || <span className="text-gray-400 italic">—</span>}
                    </td>
                    <td className="px-4 py-1.5 text-center">
                      <button
                        onClick={() => handleOpenEditModal(rec)}
                        className="p-1 hover:bg-gray-200 text-primary hover:text-primary-dark rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                        title="Edit travel bookings"
                      >
                        <EditRegular className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {crewChanges.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-xs text-gray-400 italic">
                      No travel bookings logged.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        
      </div>

      {/* 3. Add/Edit Crew Change Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in select-none">
          <div className="bg-white border border-gray-300 w-full max-w-md shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="h-10 px-3 bg-gray-150 border-b border-gray-300 flex items-center justify-between font-bold text-xs text-gray-700 uppercase tracking-wide">
              <span>{editingChange ? 'Edit Crew Change Log' : 'New Crew Change Event'}</span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <DismissRegular className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
              
              {/* Lock Warning Banner */}
              {isReadOnly && (
                <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2">
                  <InfoRegular className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>🔒 Read-only view. Profile alterations are locked.</span>
                </div>
              )}

              {/* Crew Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Crew Member *</label>
                <select
                  disabled={isReadOnly}
                  value={formCrewId}
                  onChange={(e) => setFormCrewId(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="" disabled>Select Crew...</option>
                  {crewMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Vessel Pool Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Vessel Pool / Company *</label>
                <select
                  disabled={isReadOnly}
                  value={formCompanyId}
                  onChange={(e) => setFormCompanyId(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="" disabled>Select Pool...</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Event Type */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Event Type *</label>
                <select
                  disabled={isReadOnly}
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as CrewChangeRecord['type'])}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="sign_on">Sign-On (Embarking)</option>
                  <option value="sign_off">Sign-Off (Disembarking)</option>
                </select>
              </div>

              {/* Port Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Port Location *</label>
                <select
                  disabled={isReadOnly}
                  value={formPortId}
                  onChange={(e) => setFormPortId(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="" disabled>Select Port...</option>
                  {ports.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.locode})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Input */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Date *</label>
                <input
                  disabled={isReadOnly}
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Status *</label>
                <select
                  disabled={isReadOnly}
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as CrewChangeRecord['status'])}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Flight Details */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Flight Details (Flights / Routes / Times)</label>
                <input
                  disabled={isReadOnly}
                  type="text"
                  value={formFlightDetails}
                  onChange={(e) => setFormFlightDetails(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. KLM KL809 (AMS to LHR) - Dep: 14:20"
                />
              </div>

              {/* Travel Agent */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Travel Booking Agent</label>
                <input
                  disabled={isReadOnly}
                  type="text"
                  value={formTravelAgent}
                  onChange={(e) => setFormTravelAgent(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. Global Maritime Travel Ltd"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Planning / Agent Notes</label>
                <textarea
                  disabled={isReadOnly}
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full p-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500 resize-none"
                  placeholder="Additional logistics or visa instructions..."
                />
              </div>

            </div>

            {/* Modal Footer */}
            <div className="h-12 px-3 bg-gray-100 border-t border-gray-200 flex items-center justify-between shrink-0">
              <div>
                {editingChange && !isReadOnly && (
                  <button
                    onClick={handleDelete}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-red-650 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <DeleteRegular className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-gray-300 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                {!isReadOnly && (
                  <button
                    onClick={handleSave}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <SaveRegular className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
