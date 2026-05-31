import React, { useState } from 'react';
import { 
  MapPin, 
  User, 
  ShieldAlert, 
  PlusCircle, 
  Check, 
  Moon,
  Sun
} from 'lucide-react';
import { Warehouse } from '../types';
import { Language, getTranslation } from '../translations';

interface SettingsViewProps {
  warehouses: Warehouse[];
  activeOperator: string;
  setActiveOperator: (operator: string) => void;
  onAddWarehouse: (wh: Warehouse) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  lang?: Language;
}

export default function SettingsView({
  warehouses,
  activeOperator,
  setActiveOperator,
  onAddWarehouse,
  isDarkMode,
  setIsDarkMode,
  lang = 'en'
}: SettingsViewProps) {
  
  // New Warehouse form states
  const [newWhName, setNewWhName] = useState('');
  const [newWhCode, setNewWhCode] = useState('');
  const [newWhLocation, setNewWhLocation] = useState('');
  
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleWarehouseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWhName || !newWhCode || !newWhLocation) {
      alert("Please fill in all blanks!");
      return;
    }

    onAddWarehouse({
      id: `wh-custom-${Date.now()}`,
      name: newWhName,
      code: newWhCode.toUpperCase(),
      location: newWhLocation
    });

    setNewWhName('');
    setNewWhCode('');
    setNewWhLocation('');

    setSuccessMsg("Location successfully added!");
    setTimeout(() => {
      setSuccessMsg(null);
    }, 2000);
  };

  return (
    <div id="settings-view-root" className="space-y-6 max-w-4xl">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{getTranslation(lang, 'settings')}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Manage your stock parameters, locations, and profile name.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <span className="text-[10px] font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
            <User className="h-4 w-4 text-emerald-500" /> {getTranslation(lang, 'operator_profile')}
          </span>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">{getTranslation(lang, 'your_name')}</label>
              <input
                type="text"
                value={activeOperator}
                onChange={(e) => setActiveOperator(e.target.value)}
                placeholder="Staff name"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-snug">This name will be saved with all stock updates you make.</p>
            </div>

            <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 uppercase block font-sans">{getTranslation(lang, 'offline_mode')}</span>
              <p className="text-[10px] text-emerald-900 dark:text-emerald-300 leading-snug font-normal">{getTranslation(lang, 'offline_msg')}</p>
            </div>
          </div>
        </div>

        {/* Night Mode & Safety alert thresholds block */}
        <div className="space-y-6">
          
          {/* Night Mode control card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <span className="text-[10px] font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
              <Moon className="h-4 w-4 text-emerald-500" /> {getTranslation(lang, 'theme')}
            </span>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Night Mode / ഡാർക്ക് മോഡ്</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Toggle dark theme for active audits</p>
              </div>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-12 h-6 flex items-center rounded-full p-0.5 duration-300 cursor-pointer outline-none ${
                    isDarkMode ? 'bg-emerald-600 justify-end' : 'bg-slate-300 dark:bg-slate-800 justify-start'
                }`}
              >
                <div className="bg-white dark:bg-slate-200 w-5 h-5 rounded-full shadow-md" />
              </button>
            </div>
          </div>

          {/* Warning Limits */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <span className="text-[10px] font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-amber-500" /> {getTranslation(lang, 'low_stock_alerts')}
            </span>

            <div className="space-y-3.5">
              <div className="p-3 bg-amber-50/50 dark:bg-amber-955/20 border border-amber-200 dark:border-amber-900/30 rounded-xl text-xs text-amber-900 dark:text-amber-300 leading-snug font-normal flex gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-600 dark:text-amber-500 shrink-0" />
                <p>If inventory drops below this warning level, we will show a low stock alert on your dashboard.</p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 justify-between flex mb-1">
                  <span>{getTranslation(lang, 'alert_level_threshold')}</span>
                  <span className="font-mono text-emerald-605 dark:text-emerald-400">8 items</span>
                </label>
                <input
                  type="range"
                  min="2"
                  max="30"
                  defaultValue="8"
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                  <span>2 (Low)</span>
                  <span>15 (Medium)</span>
                  <span>30 (High)</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>

      </div>

      {/* Locations management board */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest block">
            {getTranslation(lang, 'facility_settings')} ({warehouses.length})
          </span>
        </div>

        {/* Preset Loader Block */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-150 dark:border-slate-800 space-y-3">
          <div className="space-y-0.5">
            <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
              🚀 {getTranslation(lang, 'presets_title')}
            </h4>
            <p className="text-[10px] text-slate-455 dark:text-slate-400">
              {getTranslation(lang, 'presets_desc')}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { name: "Kochi Coastal Spices Warehouse", code: "KL-KOCHI-4", loc: "Willingdon Island Port Area, Kochi, Kerala", emoji: "🥥" },
              { name: "Chennai Grains Logistics Yard", code: "TN-CHENNAI-5", loc: "Guindy Industrial Estate, Chennai, Tamil Nadu", emoji: "🍚" },
              { name: "Punjab Wheat Agricultural Hub", code: "PB-ASR-6", loc: "GT Road, Amritsar, Punjab", emoji: "🌾" },
              { name: "Hyderabad Biryani Spices Depot", code: "TG-HYD-7", loc: "Gachibowli Logistics Spine, Hyderabad, Telangana", emoji: "🌶️" }
            ].map((p, idx) => {
              const alreadyExists = warehouses.some(w => w.code === p.code || w.name.includes(p.name));
              return (
                <button
                  type="button"
                  key={idx}
                  disabled={alreadyExists}
                  onClick={() => {
                    onAddWarehouse({
                      id: `wh-preset-${Date.now()}-${p.code}`,
                      name: p.name,
                      code: p.code,
                      location: p.loc
                    });
                    setSuccessMsg(`${p.emoji} ${getTranslation(lang, 'add_success')}`);
                    setTimeout(() => setSuccessMsg(null), 3000);
                  }}
                  className={`text-[10px] font-bold px-3 py-1.8 rounded-xl transition-all cursor-pointer border flex items-center gap-1 leading-none ${
                    alreadyExists 
                      ? 'bg-slate-100 dark:bg-slate-800/55 text-slate-400 dark:text-slate-650 border-slate-200/50 dark:border-slate-800/80 cursor-not-allowed'
                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-250 border-slate-200 dark:border-slate-700 shadow-3xs active:scale-95'
                  }`}
                  style={{ minHeight: '34px' }}
                >
                  <span className="text-xs">{p.emoji}</span>
                  <span>{p.code}</span>
                  {alreadyExists && <Check className="h-3 w-3 text-emerald-500 shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* List current */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {warehouses.map(wh => (
            <div key={wh.id} className="flex gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="h-9 w-9 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
                <MapPin className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-150 truncate leading-snug">{wh.name}</h4>
                  <span className="text-[9px] font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-550 dark:text-slate-400 px-1.5 py-0.2 rounded font-bold">{wh.code}</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-455 leading-tight truncate mt-0.5">{wh.location}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Add new warehouse form */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-4">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mb-3">
            <PlusCircle className="h-4 w-4 text-emerald-500" />
            {getTranslation(lang, 'add_location')}
          </h4>

          <form onSubmit={handleWarehouseSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1">{getTranslation(lang, 'name')} *</label>
              <input
                type="text"
                required
                value={newWhName}
                onChange={(e) => setNewWhName(e.target.value)}
                placeholder="e.g. West Coast Terminal"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1">{getTranslation(lang, 'code')} *</label>
              <input
                type="text"
                required
                value={newWhCode}
                onChange={(e) => setNewWhCode(e.target.value)}
                placeholder="e.g. SEA-WEST-04"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1">{getTranslation(lang, 'address')} *</label>
                <input
                  type="text"
                  required
                  value={newWhLocation}
                  onChange={(e) => setNewWhLocation(e.target.value)}
                  placeholder="Gate 19, Sea Terminal, Seattle"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                style={{ minHeight: '38px' }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0 outline-none active:scale-95 transition-transform"
              >
                +
              </button>
            </div>
          </form>

          {successMsg && (
            <p className="text-xs text-emerald-600 flex items-center gap-1.5 mt-2 font-semibold">
              <Check className="h-4 w-4" />
              {successMsg}
            </p>
          )}
        </div>

      </div>

    </div>
  );
}
