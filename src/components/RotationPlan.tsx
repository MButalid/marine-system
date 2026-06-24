import React, { useState, useMemo } from 'react';
import { useRotationStore, type RotationRecord } from '../stores/rotationStore';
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
  HistoryRegular,
  CheckmarkCircleRegular,
  TimerRegular
} from '@fluentui/react-icons';

// Helper: Parse YYYY-MM-DD date string as a local Date object to prevent timezone shifts
const parseLocalDate = (dateStr: string) => {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-indexed month
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  return new Date(dateStr);
};

// Helper: Format a Date object to YYYY-MM-DD in local time
const getLocalYYYYMMDD = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const RotationPlan: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const { rotations, timelinePeriod, addRotation, updateRotation, deleteRotation, setTimelinePeriod } = useRotationStore();
  const { crewMembers } = useCrewStore();
  const { companies } = useOrgStore();
  const { ranks } = useLookupStore();

  // State for Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRotation, setEditingRotation] = useState<RotationRecord | null>(null);

  // Form Fields State
  const [formCrewId, setFormCrewId] = useState('');
  const [formCompanyId, setFormCompanyId] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formStatus, setFormStatus] = useState<RotationRecord['status']>('planned');
  const [formNotes, setFormNotes] = useState('');

  // 1. Calculate Timeline Boundaries and Grid Columns based on active period
  const timelineConfig = useMemo(() => {
    const now = new Date();
    // Start timeline on the 1st of the current month
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    let end = new Date(start);
    const cols: { label: string; sublabel: string; date: Date }[] = [];

    if (timelinePeriod === '1m') {
      // 30 Days view (approx 1 Month)
      end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      for (let i = 0; i < totalDays; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        cols.push({
          label: d.toLocaleDateString('en-US', { month: 'short' }),
          sublabel: String(d.getDate()),
          date: d
        });
      }
    } else if (timelinePeriod === '3m') {
      // 13 Weeks view (approx 3 Months)
      end = new Date(start.getFullYear(), start.getMonth() + 3, 1);
      const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      for (let i = 0; i < totalDays; i += 7) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        cols.push({
          label: d.toLocaleDateString('en-US', { month: 'short' }),
          sublabel: `Wk ${Math.floor(i / 7) + 1} (${d.getDate()})`,
          date: d
        });
      }
    } else {
      // 6 Months view (semi-monthly columns: 1st and 15th of each month)
      end = new Date(start.getFullYear(), start.getMonth() + 6, 1);
      for (let m = 0; m < 6; m++) {
        const d1 = new Date(start.getFullYear(), start.getMonth() + m, 1);
        const d2 = new Date(start.getFullYear(), start.getMonth() + m, 15);
        cols.push({
          label: d1.toLocaleDateString('en-US', { month: 'short' }),
          sublabel: '01',
          date: d1
        });
        cols.push({
          label: d2.toLocaleDateString('en-US', { month: 'short' }),
          sublabel: '15',
          date: d2
        });
      }
    }

    return { start, end, cols };
  }, [timelinePeriod]);

  // Col sizing for layout alignment
  const colWidth = timelinePeriod === '1m' ? 42 : timelinePeriod === '3m' ? 88 : 98;
  const timelineWidth = timelineConfig.cols.length * colWidth;

  // Resolve today's indicator position
  const todayPct = useMemo(() => {
    const today = new Date();
    const startMs = timelineConfig.start.getTime();
    const endMs = timelineConfig.end.getTime();
    const todayMs = today.getTime();

    if (todayMs >= startMs && todayMs <= endMs) {
      return ((todayMs - startMs) / (endMs - startMs)) * 100;
    }
    return -1;
  }, [timelineConfig]);

  // Helper: Get bar left & width percentage
  const getBarLayout = (startDateStr: string, endDateStr: string) => {
    const rotStart = parseLocalDate(startDateStr);
    const rotEnd = parseLocalDate(endDateStr);
    const startMs = timelineConfig.start.getTime();
    const endMs = timelineConfig.end.getTime();

    if (rotEnd.getTime() < startMs || rotStart.getTime() > endMs) {
      return null; // out of scope
    }

    const totalDuration = endMs - startMs;
    const barStart = Math.max(startMs, rotStart.getTime());
    const barEnd = Math.min(endMs, rotEnd.getTime());

    const left = ((barStart - startMs) / totalDuration) * 100;
    const width = ((barEnd - barStart) / totalDuration) * 100;

    return { left, width };
  };

  const handleOpenAddModal = (crewId?: string) => {
    if (isReadOnly) return;
    setEditingRotation(null);
    setFormCrewId(crewId || crewMembers[0]?.id || '');
    setFormCompanyId(companies[0]?.id || '');
    
    // Default to local today and + 30 days
    const todayStr = getLocalYYYYMMDD();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const futureStr = getLocalYYYYMMDD(futureDate);
    
    setFormStartDate(todayStr);
    setFormEndDate(futureStr);
    setFormStatus('planned');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e: React.MouseEvent, record: RotationRecord) => {
    e.stopPropagation();
    setEditingRotation(record);
    setFormCrewId(record.crewId);
    setFormCompanyId(record.companyId);
    setFormStartDate(record.startDate);
    setFormEndDate(record.endDate);
    setFormStatus(record.status);
    setFormNotes(record.notes);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formCrewId || !formCompanyId || !formStartDate || !formEndDate) {
      alert('Please complete all required fields.');
      return;
    }

    if (parseLocalDate(formStartDate) > parseLocalDate(formEndDate)) {
      alert('Start Date cannot be after End Date.');
      return;
    }

    const payload = {
      crewId: formCrewId,
      companyId: formCompanyId,
      startDate: formStartDate,
      endDate: formEndDate,
      status: formStatus,
      notes: formNotes
    };

    if (editingRotation) {
      updateRotation(editingRotation.id, payload);
    } else {
      addRotation(payload);
    }

    setIsModalOpen(false);
    setEditingRotation(null);
  };

  const handleDelete = () => {
    if (editingRotation && window.confirm('Are you sure you want to delete this rotation assignment?')) {
      deleteRotation(editingRotation.id);
      setIsModalOpen(false);
      setEditingRotation(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white select-text relative">
      
      {/* 1. Timeline Controls Sub-bar */}
      <div className="h-10 px-3 bg-gray-150 border-b border-gray-300 flex items-center justify-between select-none">
        
        {/* Zoom Toggles */}
        <div className="flex items-center space-x-1">
          <span className="text-[11px] font-semibold text-gray-500 mr-2 uppercase tracking-wide">Timeline Zoom:</span>
          {(['1m', '3m', '6m'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setTimelinePeriod(p)}
              className={`px-3 py-1 text-xs font-semibold border cursor-pointer transition-colors ${
                timelinePeriod === p
                  ? 'bg-primary border-primary-dark text-white shadow-sm'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {p === '1m' ? '1 Month' : p === '3m' ? '3 Months' : '6 Months'}
            </button>
          ))}
        </div>

        {/* Legend Indicator */}
        <div className="hidden lg:flex items-center space-x-4 text-xs font-medium text-gray-500">
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-600 border border-emerald-700 inline-block"></span>
            <span>Active / Onboard</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-sm bg-blue-600 border border-blue-700 inline-block"></span>
            <span>Planned</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-sm bg-gray-500 border border-gray-600 inline-block"></span>
            <span>Completed</span>
          </div>
        </div>

        {/* Add Assignment Trigger */}
        {!isReadOnly && (
          <button
            onClick={() => handleOpenAddModal()}
            className="flex items-center space-x-1 px-3 py-1 bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <AddRegular className="h-3.5 w-3.5" />
            <span>Add Assignment</span>
          </button>
        )}
      </div>

      {/* 2. Visual Gantt Chart Grid Area */}
      <div className="flex-1 flex overflow-auto relative">
        
        {/* Frozen Left Pane: Crew Info Cards */}
        <div className="w-60 bg-gray-50 border-r border-gray-300 flex flex-col flex-shrink-0 sticky left-0 z-20 select-none shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)]">
          {/* Top corner alignment spacer block */}
          <div className="h-14 bg-gray-100 border-b border-gray-300 flex items-center px-3 font-semibold text-gray-700 text-xs shrink-0">
            Crew Member
          </div>
          
          {/* Scrollable list of crew members */}
          <div className="flex-1 divide-y divide-gray-200 overflow-hidden">
            {crewMembers.map((crew) => {
              const rankName = ranks.find((r) => r.id === crew.rankId)?.name || 'Unknown Rank';
              return (
                <div
                  key={crew.id}
                  onClick={() => !isReadOnly && handleOpenAddModal(crew.id)}
                  title={isReadOnly ? undefined : 'Click row to assign rotation'}
                  className={`h-14 px-3 flex items-center space-x-2.5 transition-colors text-left ${
                    isReadOnly ? '' : 'hover:bg-primary-light cursor-pointer'
                  }`}
                >
                  <img
                    src={crew.photo}
                    alt={crew.fullName}
                    className="h-8 w-8 rounded-full border border-gray-300 shadow-sm object-cover"
                  />
                  <div className="truncate min-w-0">
                    <div className="text-xs font-semibold text-gray-850 truncate">{crew.fullName}</div>
                    <div className="text-[10px] text-gray-500 truncate font-medium">{rankName}</div>
                  </div>
                </div>
              );
            })}
            {crewMembers.length === 0 && (
              <div className="p-4 text-xs text-gray-400 italic text-center">No crew members in registry.</div>
            )}
          </div>
        </div>

        {/* Scrollable Right Pane: Timeline */}
        <div className="flex-1 flex flex-col overflow-x-auto overflow-y-hidden" style={{ minWidth: 0 }}>
          
          {/* Grid Wrapper Container with fixed timeline width */}
          <div className="flex-1 flex flex-col relative" style={{ width: `${timelineWidth}px` }}>
            
            {/* Today vertical timeline pointer */}
            {todayPct >= 0 && (
              <div
                className="absolute top-0 bottom-0 border-l-2 border-red-500 border-dashed z-10 pointer-events-none"
                style={{ left: `${todayPct}%` }}
                title={`Today: ${new Date().toLocaleDateString()}`}
              >
                <span className="absolute -top-1.5 left-1 translate-y-2 bg-red-500 text-white font-bold text-[8px] px-1 rounded shadow-sm">
                  TODAY
                </span>
              </div>
            )}

            {/* Timeline Header Row */}
            <div className="h-14 bg-gray-100 border-b border-gray-300 flex sticky top-0 z-10 shrink-0 select-none">
              {timelineConfig.cols.map((col, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-center items-center border-r border-gray-200 h-full text-center"
                  style={{ width: `${colWidth}px`, flexShrink: 0 }}
                >
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{col.label}</span>
                  <span className="text-[11px] font-semibold text-gray-700">{col.sublabel}</span>
                </div>
              ))}
            </div>

            {/* Timeline Row Rows Grid */}
            <div className="flex-1 divide-y divide-gray-200 bg-white">
              {crewMembers.map((crew) => {
                const crewRotations = rotations.filter((r) => r.crewId === crew.id);

                return (
                  <div
                    key={crew.id}
                    className="h-14 relative flex items-stretch"
                  >
                    {/* Background Column gridlines */}
                    <div className="absolute inset-0 flex pointer-events-none">
                      {timelineConfig.cols.map((_, idx) => (
                        <div
                          key={idx}
                          className="border-r border-gray-100 h-full flex-shrink-0"
                          style={{ width: `${colWidth}px` }}
                        ></div>
                      ))}
                    </div>

                    {/* Gantt Bars Display Container */}
                    <div className="absolute inset-x-0 inset-y-2 z-10">
                      {crewRotations.map((rot) => {
                        const layout = getBarLayout(rot.startDate, rot.endDate);
                        if (!layout) return null; // out of scope

                        const compName = companies.find((c) => c.id === rot.companyId)?.name || 'Unknown Pool';

                        let bgStyle = 'bg-emerald-600 hover:bg-emerald-700 border-emerald-800 text-white';
                        let statusIcon = <CheckmarkCircleRegular className="h-3 w-3 inline mr-1 shrink-0" />;
                        
                        if (rot.status === 'planned') {
                          bgStyle = 'bg-blue-600 hover:bg-blue-700 border-blue-800 text-white';
                          statusIcon = <TimerRegular className="h-3 w-3 inline mr-1 shrink-0" />;
                        } else if (rot.status === 'completed') {
                          bgStyle = 'bg-gray-500 hover:bg-gray-600 border-gray-650 text-white';
                          statusIcon = <HistoryRegular className="h-3 w-3 inline mr-1 shrink-0" />;
                        }

                        return (
                          <div
                            key={rot.id}
                            onClick={(e) => handleOpenEditModal(e, rot)}
                            className={`absolute h-9 rounded border px-2 shadow-sm transition-transform duration-100 flex items-center justify-between text-xs font-semibold cursor-pointer truncate hover:scale-[1.01] hover:z-20 ${bgStyle}`}
                            style={{
                              left: `${layout.left}%`,
                              width: `${layout.width}%`,
                              minWidth: '32px'
                            }}
                            title={`${compName} (${rot.startDate} to ${rot.endDate})\nStatus: ${rot.status.toUpperCase()}\nNotes: ${rot.notes || 'None'}`}
                          >
                            <span className="truncate flex items-center text-[10px] tracking-wide font-bold">
                              {statusIcon}
                              <span className="truncate">{compName}</span>
                            </span>
                            <span className="hidden sm:inline text-[9px] opacity-80 shrink-0 font-medium ml-1">
                              {new Date(rot.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* 3. Add/Edit Rotation Dialog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in select-none">
          <div className="bg-white border border-gray-300 w-full max-w-md shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="h-10 px-3 bg-gray-150 border-b border-gray-300 flex items-center justify-between font-bold text-xs text-gray-700 uppercase tracking-wide">
              <span>{editingRotation ? 'Edit Rotation Assignment' : 'New Rotation Assignment'}</span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <DismissRegular className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4">
              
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
                  disabled={isReadOnly || editingRotation !== null}
                  value={formCrewId}
                  onChange={(e) => setFormCrewId(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  {crewMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Company Pool Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Vessel Pool / Company *</label>
                <select
                  disabled={isReadOnly}
                  value={formCompanyId}
                  onChange={(e) => setFormCompanyId(e.target.value)}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.poolType})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dates Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Start Date *</label>
                  <input
                    disabled={isReadOnly}
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full h-8 px-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">End Date *</label>
                  <input
                    disabled={isReadOnly}
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full h-8 px-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Assignment Status *</label>
                <select
                  disabled={isReadOnly}
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as RotationRecord['status'])}
                  className="w-full h-8 px-2 border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="planned">Planned (Awaiting Sign-on)</option>
                  <option value="active">Active (Currently Onboard)</option>
                  <option value="completed">Completed (Signed Off)</option>
                </select>
              </div>

              {/* Notes Input */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Planning Notes</label>
                <textarea
                  disabled={isReadOnly}
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full p-2 border border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500 resize-none"
                  placeholder="e.g. voyage details, port details, flights info..."
                />
              </div>

            </div>

            {/* Modal Footer */}
            <div className="h-12 px-3 bg-gray-100 border-t border-gray-200 flex items-center justify-between">
              <div>
                {editingRotation && !isReadOnly && (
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
