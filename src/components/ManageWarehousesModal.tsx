import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Edit2, Check, MapPin, Warehouse, Barcode, Trash2 } from 'lucide-react';
import { Warehouse as WarehouseType } from '../types';
import { Language, getTranslation } from '../translations';

interface ManageWarehousesModalProps {
  isOpen: boolean;
  onClose: () => void;
  warehouses: WarehouseType[];
  onAddWarehouse: (wh: WarehouseType) => void;
  onUpdateWarehouse: (id: string, updatedData: Partial<WarehouseType>) => void;
  onDeleteWarehouse?: (id: string) => void;
  lang: Language;
}

export default function ManageWarehousesModal({
  isOpen,
  onClose,
  warehouses,
  onAddWarehouse,
  onUpdateWarehouse,
  onDeleteWarehouse,
  lang = 'en'
}: ManageWarehousesModalProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New form state
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newLoc, setNewLoc] = useState('');

  // Editing state
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editLoc, setEditLoc] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCode.trim() || !newLoc.trim()) return;

    onAddWarehouse({
      id: `wh-added-${Date.now()}`,
      name: newName.trim(),
      code: newCode.trim().toUpperCase(),
      location: newLoc.trim()
    });

    setNewName('');
    setNewCode('');
    setNewLoc('');
    setIsAdding(false);
  };

  const startEditing = (wh: WarehouseType) => {
    setEditingId(wh.id);
    setEditName(wh.name);
    setEditCode(wh.code);
    setEditLoc(wh.location);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim() || !editCode.trim() || !editLoc.trim()) return;

    onUpdateWarehouse(id, {
      name: editName.trim(),
      code: editCode.trim().toUpperCase(),
      location: editLoc.trim()
    });
    setEditingId(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          id="manage-wh-backdrop" 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs"
        >
          {/* Dismiss backdrop on click */}
          <div className="absolute inset-0" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[85vh] z-10"
            id="manage-wh-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-20">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 rounded-xl">
                  <Warehouse className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {lang === 'ml' ? 'സംഭരണശാലകൾ കൈകാര്യം ചെയ്യുക' : 'Manage Warehouses & Locations'}
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {lang === 'ml' ? 'ശാഖകളും വിലാസങ്ങളും ചേർക്കുക/തിരുത്തുക' : 'Create, edit, and coordinate warehouse branches'}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={onClose} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Workspace Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Top add trigger button */}
              {!isAdding && (
                <button
                  type="button"
                  onClick={() => setIsAdding(true)}
                  className="w-full flex items-center justify-center gap-2 border border-dashed border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/10 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs py-3 rounded-xl transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>{lang === 'ml' ? 'പുതിയ ശാഖ ചേർക്കുക' : 'Add New Warehouse Branch'}</span>
                </button>
              )}

              {/* Add form */}
              {isAdding && (
                <motion.form 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleAddSubmit} 
                  className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      ✨ New Facility coordinates
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setIsAdding(false)} 
                      className="text-[10px] text-slate-400 dark:text-slate-500 hover:underline font-bold"
                    >
                      {lang === 'ml' ? 'വേണ്ട' : 'Cancel'}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'name')}</label>
                      <input
                        type="text"
                        required
                        placeholder={lang === 'ml' ? 'സംഭരണശാല പേര് നൽകുക' : "e.g. Central Malabar Hub"}
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'code')}</label>
                        <input
                          type="text"
                          required
                          placeholder="KL-CLT-1"
                          value={newCode}
                          onChange={e => setNewCode(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 focus:ring-1 focus:ring-emerald-500 outline-none uppercase font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'address')}</label>
                        <input
                          type="text"
                          required
                          placeholder="Calicut, Kerala"
                          value={newLoc}
                          onChange={e => setNewLoc(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl mt-2 transition-all shadow-md shadow-emerald-550/10"
                  >
                    + {lang === 'ml' ? 'ശാഖ ചേർക്കുക' : 'Register Branch'}
                  </button>
                </motion.form>
              )}

              {/* Warehouses list */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  📂 {lang === 'ml' ? 'നിലവിലുള്ളവ' : 'Registered Branches'} ({warehouses.length})
                </span>

                <div className="space-y-3">
                  {warehouses.map((wh) => {
                    const isEditing = editingId === wh.id;
                    return (
                      <div
                        key={wh.id}
                        className="p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-2xl border border-slate-150 dark:border-slate-800/80 transition-all hover:bg-slate-50/70 dark:hover:bg-slate-800/60"
                      >
                        {isEditing ? (
                          <div className="space-y-3 text-left">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'name')}</label>
                              <input
                                type="text"
                                value={editName}
                                onChange={e => setEditName(e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 outline-none font-bold focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'code')}</label>
                                <input
                                  type="text"
                                  value={editCode}
                                  onChange={e => setEditCode(e.target.value)}
                                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 outline-none uppercase font-mono"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">{getTranslation(lang, 'address')}</label>
                                <input
                                  type="text"
                                  value={editLoc}
                                  onChange={e => setEditLoc(e.target.value)}
                                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 mt-1 outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                              {onDeleteWarehouse && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(
                                      lang === 'ml'
                                        ? `തീർച്ചയായും ഈ സംഭരണശാല നീക്കം ചെയ്യണോ?`
                                        : `Are you sure you want to delete "${wh.name}"? All inventory stocks recorded at this location will be purged.`
                                    )) {
                                      onDeleteWarehouse(wh.id);
                                      setEditingId(null);
                                    }
                                  }}
                                  className="text-xs bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-450 border border-rose-200/50 dark:border-rose-900/40 font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                                  title="Delete facility"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>{lang === 'ml' ? 'നീക്കം ചെയ്യുക' : 'Delete'}</span>
                                </button>
                              )}
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-750 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-3.5 py-1.5 rounded-xl transition-all"
                                >
                                  {lang === 'ml' ? 'വേണ്ട' : 'Cancel'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(wh.id)}
                                  className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>{lang === 'ml' ? 'സംരക്ഷിക്കുക' : 'Save'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[9.5px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30 px-1.5 py-0.5 rounded-lg leading-none uppercase font-mono">
                                  {wh.code}
                                </span>
                                <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-155 truncate leading-none">
                                  {wh.name}
                                </h5>
                              </div>
                              <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-1.5 flex items-center gap-1 font-medium">
                                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                <span>{wh.location}</span>
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditing(wh)}
                                className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl cursor-pointer transition-colors flex items-center gap-1"
                                title="Edit branch coordinates"
                              >
                                <Edit2 className="h-3 w-3" />
                                <span>{lang === 'ml' ? 'തിരുത്തുക' : 'Edit'}</span>
                              </button>
                              {onDeleteWarehouse && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(
                                      lang === 'ml'
                                        ? `തീർച്ചയായും ഈ സംഭരണശാല നീക്കം ചെയ്യണോ?`
                                        : `Are you sure you want to delete "${wh.name}"? All inventory stocks recorded at this location will be purged.`
                                    )) {
                                      onDeleteWarehouse(wh.id);
                                    }
                                  }}
                                  className="text-rose-600 hover:text-white dark:text-rose-450 dark:hover:text-white bg-slate-100 hover:bg-rose-600 dark:bg-slate-800 dark:hover:bg-rose-600 border border-slate-200 dark:border-slate-700 hover:border-rose-600 dark:hover:border-rose-600 p-1.5 rounded-xl cursor-pointer transition-colors"
                                  title="Delete facility"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
