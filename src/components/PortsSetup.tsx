import React, { useState } from 'react';
import { useLookupStore, type Port } from '../stores/lookupStore';
import { useAuthStore } from '../stores/authStore';
import {
  AddRegular,
  CheckmarkRegular,
  DismissRegular,
  DeleteRegular,
  LockClosedRegular
} from '@fluentui/react-icons';

export const PortsSetup: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const { ports, addPort, updatePort, deletePort } = useLookupStore();

  // Add state
  const [newName, setNewName] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newLocode, setNewLocode] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingCountry, setEditingCountry] = useState('');
  const [editingLocode, setEditingLocode] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newName.trim() || !newCountry.trim() || !newLocode.trim()) return;

    const sanitizedLocode = newLocode.trim().toUpperCase();

    // Validate LOCODE length
    if (sanitizedLocode.length !== 5) {
      alert('LOCODE must be exactly 5 characters (e.g. NLRTM, SGSIN).');
      return;
    }

    // Check duplicate LOCODE
    if (ports.some((p) => p.locode === sanitizedLocode)) {
      alert('This LOCODE is already registered.');
      return;
    }

    addPort(newName.trim(), newCountry.trim(), sanitizedLocode);
    setNewName('');
    setNewCountry('');
    setNewLocode('');
  };

  const startEditing = (port: Port) => {
    if (isReadOnly) return;
    setEditingId(port.id);
    setEditingName(port.name);
    setEditingCountry(port.country);
    setEditingLocode(port.locode);
  };

  const saveEdit = (id: string) => {
    if (isReadOnly || !editingName.trim() || !editingCountry.trim() || !editingLocode.trim()) return;
    const sanitizedLocode = editingLocode.trim().toUpperCase();
    if (sanitizedLocode.length !== 5) {
      alert('LOCODE must be exactly 5 characters.');
      return;
    }
    updatePort(id, editingName.trim(), editingCountry.trim(), sanitizedLocode);
    setEditingId(null);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6 select-text">
      
      {/* Read-only Banner */}
      {isReadOnly && (
        <div className="p-3 bg-amber-50 border-l-4 border-amber-500 text-amber-800 text-xs font-semibold flex items-center space-x-2.5 shadow-sm">
          <LockClosedRegular className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Read-only Mode: You are logged in as a Viewer. Reference table modifications are disabled.</span>
        </div>
      )}

      {/* Ports Table Card */}
      <div className="bg-white border border-gray-300 shadow-sm flex flex-col max-w-4xl mx-auto">
        <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider">
          Ports Registry & UN/LOCODE Mapping
        </div>
        
        <div className="p-5 space-y-4">
          <div className="border border-gray-200 overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <th className="px-4 py-2 w-2/5">Port Name</th>
                  <th className="px-4 py-2 w-1/3">Country</th>
                  <th className="px-4 py-2 w-1/5 font-mono">LOCODE</th>
                  {!isReadOnly && <th className="px-4 py-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {ports.map((port) => {
                  const isEditing = editingId === port.id;
                  return (
                    <tr key={port.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm text-gray-800 font-semibold">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="border border-gray-300 px-2 py-0.5 w-full max-w-xs focus:outline-none focus:border-primary text-sm font-semibold"
                            required
                          />
                        ) : (
                          <span>{port.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingCountry}
                            onChange={(e) => setEditingCountry(e.target.value)}
                            className="border border-gray-300 px-2 py-0.5 w-full max-w-xs focus:outline-none focus:border-primary text-sm"
                            required
                          />
                        ) : (
                          <span>{port.country}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        {isEditing ? (
                          <input
                            type="text"
                            maxLength={5}
                            value={editingLocode}
                            onChange={(e) => setEditingLocode(e.target.value)}
                            className="border border-gray-300 px-2 py-0.5 w-24 focus:outline-none focus:border-primary text-sm font-mono uppercase"
                            required
                          />
                        ) : (
                          <span className="font-mono bg-gray-100 px-2 py-0.5 border border-gray-200 text-gray-600 rounded-[2px] font-bold">
                            {port.locode}
                          </span>
                        )}
                      </td>
                      {!isReadOnly && (
                        <td className="px-4 py-2 text-right space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => saveEdit(port.id)}
                                className="text-green-600 hover:text-green-800 p-0.5 cursor-pointer"
                                title="Save"
                              >
                                <CheckmarkRegular className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                                title="Cancel"
                              >
                                <DismissRegular className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => startEditing(port)}
                                className="text-primary hover:text-primary-dark cursor-pointer text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deletePort(port.id)}
                                className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer align-middle"
                                title="Delete"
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
                {ports.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-4 text-center text-gray-400 italic">
                      No ports registered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Add Port Row */}
          {!isReadOnly && (
            <form onSubmit={handleAdd} className="bg-gray-50 border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
              <div className="space-y-1 flex-1 min-w-[150px]">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Port Name
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Vancouver"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-full font-semibold"
                />
              </div>
              <div className="space-y-1 flex-1 min-w-[150px]">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Country
                </span>
                <input
                  type="text"
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  placeholder="e.g. Canada"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-full"
                />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider font-mono">
                  LOCODE (5-Letter)
                </span>
                <input
                  type="text"
                  maxLength={5}
                  value={newLocode}
                  onChange={(e) => setNewLocode(e.target.value)}
                  placeholder="e.g. CAVAN"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-28 uppercase font-mono"
                />
              </div>
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center space-x-1 cursor-pointer h-7"
              >
                <AddRegular className="h-3.5 w-3.5" />
                <span>Add Port</span>
              </button>
            </form>
          )}
        </div>
      </div>

    </div>
  );
};
