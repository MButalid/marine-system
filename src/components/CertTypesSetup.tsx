import React, { useState } from 'react';
import { useLookupStore, type CertificateType } from '../stores/lookupStore';
import { useAuthStore } from '../stores/authStore';
import {
  AddRegular,
  CheckmarkRegular,
  DismissRegular,
  DeleteRegular,
  LockClosedRegular
} from '@fluentui/react-icons';

export const CertTypesSetup: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const { certificateTypes, addCertificateType, updateCertificateType, deleteCertificateType } = useLookupStore();

  // Add state
  const [newName, setNewName] = useState('');
  const [newExpiry, setNewExpiry] = useState(true);
  const [newRequired, setNewRequired] = useState(true);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingExpiry, setEditingExpiry] = useState(true);
  const [editingRequired, setEditingRequired] = useState(true);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newName.trim()) return;

    // Check duplicate
    if (certificateTypes.some((c) => c.name.toLowerCase() === newName.trim().toLowerCase())) {
      alert('This certificate type name already exists.');
      return;
    }

    addCertificateType(newName.trim(), newExpiry, newRequired);
    setNewName('');
    setNewExpiry(true);
    setNewRequired(true);
  };

  const startEditing = (certType: CertificateType) => {
    if (isReadOnly) return;
    setEditingId(certType.id);
    setEditingName(certType.name);
    setEditingExpiry(certType.expiryTracked);
    setEditingRequired(certType.required);
  };

  const saveEdit = (id: string) => {
    if (isReadOnly || !editingName.trim()) return;
    updateCertificateType(id, editingName.trim(), editingExpiry, editingRequired);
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

      {/* CertTypes Table Card */}
      <div className="bg-white border border-gray-300 shadow-sm flex flex-col max-w-4xl mx-auto">
        <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider">
          Certificate Types Registry & Expiry Rules
        </div>
        
        <div className="p-5 space-y-4">
          <div className="border border-gray-200 overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <th className="px-4 py-2 w-1/2">Certificate Type Name</th>
                  <th className="px-4 py-2 w-1/5 text-center">Expiry Tracked</th>
                  <th className="px-4 py-2 w-1/5 text-center">Mandatory</th>
                  {!isReadOnly && <th className="px-4 py-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {certificateTypes.map((cert) => {
                  const isEditing = editingId === cert.id;
                  return (
                    <tr key={cert.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm text-gray-800 font-semibold">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="border border-gray-300 px-2 py-0.5 w-full max-w-md focus:outline-none focus:border-primary text-sm font-semibold"
                            required
                          />
                        ) : (
                          <span>{cert.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-center text-sm">
                        {isEditing ? (
                          <input
                            type="checkbox"
                            checked={editingExpiry}
                            onChange={(e) => setEditingExpiry(e.target.checked)}
                            className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                          />
                        ) : (
                          <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-bold border uppercase ${
                            cert.expiryTracked
                              ? 'bg-green-50 border-green-200 text-green-700'
                              : 'bg-gray-50 border-gray-200 text-gray-400'
                          }`}>
                            {cert.expiryTracked ? 'Yes' : 'No'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-center text-sm">
                        {isEditing ? (
                          <input
                            type="checkbox"
                            checked={editingRequired}
                            onChange={(e) => setEditingRequired(e.target.checked)}
                            className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                          />
                        ) : (
                          <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-bold border uppercase ${
                            cert.required
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : 'bg-gray-50 border-gray-200 text-gray-400'
                          }`}>
                            {cert.required ? 'Mandatory' : 'Optional'}
                          </span>
                        )}
                      </td>
                      {!isReadOnly && (
                        <td className="px-4 py-2 text-right space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => saveEdit(cert.id)}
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
                                onClick={() => startEditing(cert)}
                                className="text-primary hover:text-primary-dark cursor-pointer text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteCertificateType(cert.id)}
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
                {certificateTypes.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-4 text-center text-gray-400 italic">
                      No certificate types registered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Add CertType Row */}
          {!isReadOnly && (
            <form onSubmit={handleAdd} className="bg-gray-50 border border-gray-200 p-3 flex flex-wrap gap-4 items-center">
              <div className="space-y-1 flex-1 min-w-[200px]">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Certificate Type Name
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Helideck Assistant Certificate"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-full font-semibold"
                />
              </div>
              
              <div className="flex items-center space-x-2 mt-4 select-none">
                <input
                  type="checkbox"
                  id="newExpiry"
                  checked={newExpiry}
                  onChange={(e) => setNewExpiry(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded-[2px] cursor-pointer"
                />
                <label htmlFor="newExpiry" className="text-xs text-gray-700 font-medium cursor-pointer">
                  Track Expiration Date
                </label>
              </div>

              <div className="flex items-center space-x-2 mt-4 select-none">
                <input
                  type="checkbox"
                  id="newRequired"
                  checked={newRequired}
                  onChange={(e) => setNewRequired(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded-[2px] cursor-pointer"
                />
                <label htmlFor="newRequired" className="text-xs text-gray-700 font-medium cursor-pointer">
                  Mandatory Certificate
                </label>
              </div>

              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center space-x-1 cursor-pointer h-7 mt-4"
              >
                <AddRegular className="h-3.5 w-3.5" />
                <span>Add Type</span>
              </button>
            </form>
          )}
        </div>
      </div>

    </div>
  );
};
