import React, { useState } from 'react';
import { useLookupStore, type Rank } from '../stores/lookupStore';
import { useAuthStore } from '../stores/authStore';
import {
  AddRegular,
  CheckmarkRegular,
  DismissRegular,
  DeleteRegular,
  LockClosedRegular
} from '@fluentui/react-icons';

export const RanksSetup: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isReadOnly = user?.role === 'viewer';

  const { ranks, addRank, updateRank, deleteRank } = useLookupStore();

  // Add Rank state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Rank['category']>('deck');

  // Edit Rank state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingCategory, setEditingCategory] = useState<Rank['category']>('deck');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !newName.trim()) return;
    
    // Check if duplicate name
    if (ranks.some((r) => r.name.toLowerCase() === newName.trim().toLowerCase())) {
      alert('This rank name already exists.');
      return;
    }

    addRank(newName.trim(), newCategory);
    setNewName('');
    setNewCategory('deck');
  };

  const startEditing = (rank: Rank) => {
    if (isReadOnly) return;
    setEditingId(rank.id);
    setEditingName(rank.name);
    setEditingCategory(rank.category);
  };

  const saveEdit = (id: string) => {
    if (isReadOnly || !editingName.trim()) return;
    updateRank(id, editingName.trim(), editingCategory);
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

      {/* Ranks Table Card */}
      <div className="bg-white border border-gray-300 shadow-sm flex flex-col max-w-4xl mx-auto">
        <div className="bg-gray-150 px-4 py-2.5 border-b border-gray-300 font-bold text-xs text-gray-700 uppercase tracking-wider">
          Ranks Registry & Department Mapping
        </div>
        
        <div className="p-5 space-y-4">
          <div className="border border-gray-200 overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  <th className="px-4 py-2 w-1/2">Rank Title</th>
                  <th className="px-4 py-2 w-1/4">Department Category</th>
                  {!isReadOnly && <th className="px-4 py-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {ranks.map((rank) => {
                  const isEditing = editingId === rank.id;
                  return (
                    <tr key={rank.id} className="hover:bg-gray-50">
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
                          <span>{rank.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {isEditing ? (
                          <select
                            value={editingCategory}
                            onChange={(e) => setEditingCategory(e.target.value as Rank['category'])}
                            className="border border-gray-300 px-2 py-0.5 focus:outline-none focus:border-primary text-xs"
                          >
                            <option value="deck">Deck Department</option>
                            <option value="engine">Engine Department</option>
                            <option value="catering">Catering Department</option>
                            <option value="other">Other Operations</option>
                          </select>
                        ) : (
                          <span className={`px-2 py-0.5 border text-[10px] font-bold uppercase ${
                            rank.category === 'deck'
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : rank.category === 'engine'
                              ? 'bg-orange-50 border-orange-200 text-orange-700'
                              : rank.category === 'catering'
                              ? 'bg-green-50 border-green-200 text-green-700'
                              : 'bg-purple-50 border-purple-200 text-purple-700'
                          }`}>
                            {rank.category}
                          </span>
                        )}
                      </td>
                      {!isReadOnly && (
                        <td className="px-4 py-2 text-right space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => saveEdit(rank.id)}
                                className="text-green-600 hover:text-green-800 p-0.5 cursor-pointer"
                                title="Save Rank"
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
                                onClick={() => startEditing(rank)}
                                className="text-primary hover:text-primary-dark cursor-pointer text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteRank(rank.id)}
                                className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer align-middle"
                                title="Delete Rank"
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
                {ranks.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-gray-400 italic">
                      No ranks registered in the system.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Add Rank Row */}
          {!isReadOnly && (
            <form onSubmit={handleAdd} className="bg-gray-50 border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
              <div className="space-y-1 flex-1 min-w-[200px]">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Rank Title
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Third Officer"
                  required
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-full font-semibold"
                />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  Department Category
                </span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Rank['category'])}
                  className="border border-gray-300 bg-white px-2 py-1 text-xs focus:outline-none focus:border-primary w-44"
                >
                  <option value="deck">Deck Department</option>
                  <option value="engine">Engine Department</option>
                  <option value="catering">Catering Department</option>
                  <option value="other">Other Operations</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white font-bold py-1 px-3 text-xs shadow-sm flex items-center space-x-1 cursor-pointer h-7"
              >
                <AddRegular className="h-3.5 w-3.5" />
                <span>Add Rank</span>
              </button>
            </form>
          )}
        </div>
      </div>

    </div>
  );
};
