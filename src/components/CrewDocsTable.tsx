import React, { useState, useMemo } from 'react';
import { useCrewStore, type CrewDocument } from '../stores/crewStore';
import { useLookupStore } from '../stores/lookupStore';
import { useAuthStore } from '../stores/authStore';
import {
  AddRegular,
  CheckmarkRegular,
  DismissRegular,
  DeleteRegular
} from '@fluentui/react-icons';

interface CrewDocsTableProps {
  crewId: string;
}

export const CrewDocsTable: React.FC<CrewDocsTableProps> = ({ crewId }) => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const crewMembers = useCrewStore((state) => state.crewMembers);
  const { addDocumentToCrew, updateDocumentInCrew, deleteDocumentFromCrew } = useCrewStore();
  const { documentTypes, certificateTypes } = useLookupStore();

  const crew = crewMembers.find((m) => m.id === crewId);

  // Combine both lookup lists to match types
  const docTypesList = useMemo(() => {
    return [
      ...documentTypes.map((d) => ({ ...d, isCertificate: false })),
      ...certificateTypes.map((c) => ({ ...c, isCertificate: true }))
    ];
  }, [documentTypes, certificateTypes]);

  // Inline edit state
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editTypeId, setEditTypeId] = useState('');
  const [editNumber, setEditNumber] = useState('');
  const [editIssued, setEditIssued] = useState('');
  const [editExpiry, setEditExpiry] = useState('');

  // Add state
  const [newTypeId, setNewTypeId] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newIssued, setNewIssued] = useState('');
  const [newExpiry, setNewExpiry] = useState('');

  // Use Memo helper to avoid recalculating docTypesList on every render

  if (!crew) {
    return <div className="text-gray-400 text-xs italic">No crew member selected.</div>;
  }

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newTypeId || !newNumber.trim() || !newIssued || !newExpiry) return;

    const matchedType = docTypesList.find((t) => t.id === newTypeId);
    if (!matchedType) return;

    addDocumentToCrew(crewId, {
      typeId: newTypeId,
      number: newNumber.trim(),
      issuedDate: newIssued,
      expiryDate: newExpiry,
      isCertificate: matchedType.isCertificate
    });

    setNewTypeId('');
    setNewNumber('');
    setNewIssued('');
    setNewExpiry('');
  };

  const startEditing = (doc: CrewDocument) => {
    if (isReadOnly) return;
    setEditingDocId(doc.id);
    setEditTypeId(doc.typeId);
    setEditNumber(doc.number);
    setEditIssued(doc.issuedDate);
    setEditExpiry(doc.expiryDate);
  };

  const handleSaveEdit = (docId: string) => {
    if (isReadOnly || !editTypeId || !editNumber.trim() || !editIssued || !editExpiry) return;
    
    const matchedType = docTypesList.find((t) => t.id === editTypeId);
    if (!matchedType) return;

    updateDocumentInCrew(crewId, docId, {
      typeId: editTypeId,
      number: editNumber.trim(),
      issuedDate: editIssued,
      expiryDate: editExpiry,
      isCertificate: matchedType.isCertificate
    });

    setEditingDocId(null);
  };

  const getExpiryBadge = (expiryDateStr: string) => {
    if (!expiryDateStr) return null;
    const today = new Date();
    const expDate = new Date(expiryDateStr);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return (
        <span className="px-2 py-0.5 border bg-red-50 border-red-200 text-red-700 text-[10px] font-bold uppercase tracking-wide">
          Expired
        </span>
      );
    } else if (diffDays <= 90) {
      return (
        <span className="px-2 py-0.5 border bg-amber-50 border-amber-200 text-amber-700 text-[10px] font-bold uppercase tracking-wide">
          Expiring ({diffDays}d)
        </span>
      );
    } else {
      return (
        <span className="px-2 py-0.5 border bg-green-50 border-green-200 text-green-700 text-[10px] font-bold uppercase tracking-wide">
          Valid
        </span>
      );
    }
  };

  return (
    <div className="space-y-5 select-text">
      
      {/* Document Grid Container */}
      <div className="border border-gray-200 overflow-hidden shadow-inner">
        <table className="w-full text-left text-xs divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 select-none">
              <th className="px-3 py-2 w-1/4">Type</th>
              <th className="px-3 py-2 w-1/5">Number</th>
              <th className="px-3 py-2 w-1/6">Issued Date</th>
              <th className="px-3 py-2 w-1/6">Expiry Date</th>
              <th className="px-3 py-2 text-center w-1/6">Status</th>
              {!isReadOnly && <th className="px-3 py-2 text-right w-12">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-150 bg-white">
            {crew.documents.map((doc) => {
              const isEditing = editingDocId === doc.id;
              const typeName = docTypesList.find((t) => t.id === doc.typeId)?.name || 'Unknown Type';
              return (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="px-3 py-1.5 text-xs text-gray-800 font-semibold">
                    {isEditing ? (
                      <select
                        value={editTypeId}
                        onChange={(e) => setEditTypeId(e.target.value)}
                        className="border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:border-primary w-full"
                      >
                        {docTypesList.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.isCertificate ? 'Cert' : 'Doc'})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span>{typeName}</span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-xs text-gray-700 font-mono">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editNumber}
                        onChange={(e) => setEditNumber(e.target.value)}
                        className="border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:border-primary w-full font-mono"
                        required
                      />
                    ) : (
                      <span>{doc.number}</span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-xs text-gray-600">
                    {isEditing ? (
                      <input
                        type="date"
                        value={editIssued}
                        onChange={(e) => setEditIssued(e.target.value)}
                        className="border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:border-primary w-full"
                        required
                      />
                    ) : (
                      <span>{doc.issuedDate}</span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-xs text-gray-600">
                    {isEditing ? (
                      <input
                        type="date"
                        value={editExpiry}
                        onChange={(e) => setEditExpiry(e.target.value)}
                        className="border border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:border-primary w-full"
                        required
                      />
                    ) : (
                      <span>{doc.expiryDate}</span>
                    )}
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    {getExpiryBadge(doc.expiryDate)}
                  </td>
                  {!isReadOnly && (
                    <td className="px-3 py-1.5 text-right space-x-1 whitespace-nowrap">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(doc.id)}
                            className="text-green-600 hover:text-green-800 p-0.5 cursor-pointer"
                            title="Save"
                          >
                            <CheckmarkRegular className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingDocId(null)}
                            className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                            title="Cancel"
                          >
                            <DismissRegular className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditing(doc)}
                            className="text-primary hover:text-primary-dark cursor-pointer font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteDocumentFromCrew(crewId, doc.id)}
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
            {crew.documents.length === 0 && (
              <tr>
                <td colSpan={isReadOnly ? 5 : 6} className="px-3 py-4 text-center text-gray-400 italic select-none">
                  No documents or certificates attached.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Document Section (Admins only) */}
      {!isReadOnly && (
        <div className="bg-gray-50 border border-gray-200 p-4">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 select-none">
            Attach New Document / Certificate
          </div>
          <form onSubmit={handleAddDoc} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider select-none">
                Type
              </label>
              <select
                value={newTypeId}
                onChange={(e) => setNewTypeId(e.target.value)}
                required
                className="w-full border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary"
              >
                <option value="">-- Select Type --</option>
                {docTypesList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.isCertificate ? 'Cert' : 'Doc'})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider select-none">
                Number
              </label>
              <input
                type="text"
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value)}
                placeholder="e.g. PP-12948A"
                required
                className="w-full border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider select-none">
                Issued Date
              </label>
              <input
                type="date"
                value={newIssued}
                onChange={(e) => setNewIssued(e.target.value)}
                required
                className="w-full border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider select-none">
                Expiry Date
              </label>
              <input
                type="date"
                value={newExpiry}
                onChange={(e) => setNewExpiry(e.target.value)}
                required
                className="w-full border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center justify-center space-x-1 cursor-pointer h-7"
            >
              <AddRegular className="h-3.5 w-3.5" />
              <span>Attach Row</span>
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
