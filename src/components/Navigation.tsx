import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Box,
  Warehouse,
  Bell,
  Menu,
  X,
  Layers,
  BarChart3,
  Settings,
  Grid,
  TrendingUp,
  AlertTriangle,
  Barcode
} from 'lucide-react';
import { Language, getTranslation } from '../translations';
import { Warehouse as WarehouseModel } from '../types';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadCount: number;
  lowStockCount: number;
  lang?: Language;
  setLang?: (lang: Language) => void;
  onScanClick?: () => void;
}

export function Sidebar({ activeTab, setActiveTab, unreadCount, lowStockCount, lang = 'en', setLang }: NavigationProps) {
  const primaryNavItems = [
    { id: 'dashboard', label: getTranslation(lang, 'dashboard'), icon: LayoutDashboard },
    { id: 'products', label: getTranslation(lang, 'products'), icon: Box },
    { id: 'inventory', label: getTranslation(lang, 'facility_settings'), icon: Warehouse, alertCount: lowStockCount },
    { id: 'notifications', label: getTranslation(lang, 'alerts'), icon: Bell, alertCount: unreadCount },
  ];

  const secondaryNavItems = [
    { id: 'settings', label: getTranslation(lang, 'settings'), icon: Settings },
  ];

  return (
    <aside 
      id="tablet-desktop-sidebar" 
      className="hidden md:flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-900 select-none pb-5"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 p-6 border-b border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white shadow-lg shadow-emerald-900/20">
          <Warehouse className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-bold text-white tracking-tight leading-tight">{getTranslation(lang, 'app_title')}</h1>
          <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase tracking-wider font-mono">{getTranslation(lang, 'live_auditing')}</span>
        </div>
      </div>

      {/* Main Sections */}
      <div className="flex-1 overflow-y-auto pt-6 space-y-7 px-2">
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3 px-4">{getTranslation(lang, 'main_console')}</span>
          <nav className="space-y-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between rounded-lg border-l-4 py-2.5 pr-3.5 pl-3 text-sm font-medium transition-all duration-150 outline-none ${
                    isActive
                      ? 'border-emerald-600 bg-slate-800 text-white'
                      : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.alertCount !== undefined && item.alertCount > 0 && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-emerald-600 text-white' : item.id === 'inventory' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                    }`}>
                      {item.alertCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3 px-4">{getTranslation(lang, 'mgmt_config')}</span>
          <nav className="space-y-1">
            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-lg border-l-4 py-2.5 pr-3.5 pl-3 text-sm font-medium transition-all duration-150 outline-none ${
                    isActive
                      ? 'border-emerald-600 bg-slate-800 text-white'
                      : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Language switcher inside Sidebar */}
      {setLang && (
        <div className="px-5 mb-4 select-none">
          <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Language / ഭാഷ</span>
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setLang('en')}
              className={`flex-1 text-[10.5px] font-semibold py-1.5 rounded-lg transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🇬🇧 English
            </button>
            <button
              onClick={() => setLang('ml')}
              className={`flex-1 text-[10.5px] font-semibold py-1.5 rounded-lg transition-colors cursor-pointer ${
                lang === 'ml'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🇮🇳 മലയാളം
            </button>
          </div>
        </div>
      )}

      {/* Footer Profile Details */}
      <div className="border-t border-slate-800 pt-4 px-5 flex items-center gap-3">
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
          alt="Staff Profile"
          className="h-9 w-9 rounded-full object-cover border border-slate-700"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-200 truncate">Ameen Admin</p>
          <p className="text-[10px] text-slate-500 truncate">ameen0807@corp.com</p>
        </div>
      </div>
    </aside>
  );
}

export function BottomNav({ activeTab, setActiveTab, unreadCount, lowStockCount, lang = 'en', onScanClick }: NavigationProps) {
  const bottomItems = [
    { id: 'dashboard', label: getTranslation(lang, 'dashboard'), icon: LayoutDashboard },
    { id: 'products', label: getTranslation(lang, 'products'), icon: Box },
    { id: 'scan', label: lang === 'ml' ? 'സ്കാൻ ചെയ്യുക' : 'Scan', icon: Barcode, isScanAction: true },
    { id: 'notifications', label: getTranslation(lang, 'alerts'), icon: Bell, alertCount: unreadCount },
  ];

  return (
    <nav 
      id="mobile-bottom-navigation" 
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 flex justify-around items-center"
    >
      {bottomItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        const handleClick = () => {
          if (item.isScanAction) {
            onScanClick?.();
          } else {
            setActiveTab(item.id);
          }
        };

        return (
          <button
            key={item.id}
            onClick={handleClick}
            id={`bottom-btn-${item.id}`}
            className="flex flex-col items-center justify-center flex-1 h-full py-1 relative min-w-[56px] rounded-lg active:bg-slate-50 dark:active:bg-slate-800 transition-colors cursor-pointer select-none"
            style={{ minWidth: '48px', minHeight: '48px' }} // Ensures large touch targeting for mobile
          >
            <div className="relative">
              <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-650 stroke-[2.5px] dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500 stroke-[1.8px]'}`} />
              {item.alertCount !== undefined && item.alertCount > 0 && (
                <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full text-[9px] font-bold px-1 text-white bg-rose-500 shadow-xs">
                  {item.alertCount}
                </span>
              )}
            </div>
            <span className={`text-[10px] mt-1 font-medium transition-colors tracking-tight ${
              isActive ? 'text-emerald-650 dark:text-emerald-400 font-semibold' : 'text-slate-400 dark:text-slate-500 font-normal'
            }`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

interface HamburgerProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadCount?: number;
  lowStockCount?: number;
  lang?: Language;
  setLang?: (lang: Language) => void;
}

export function HamburgerMenu({
  activeTab,
  setActiveTab,
  unreadCount = 0,
  lowStockCount = 0,
  lang = 'en',
  setLang
}: HamburgerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const extraItems = [
    { id: 'inventory', label: getTranslation(lang, 'facility_settings'), sub: lang === 'ml' ? 'സംഭരണശാലകളും ശാഖകളും' : 'Locations & Warehouses', icon: Warehouse },
    { id: 'notifications', label: getTranslation(lang, 'alerts'), sub: lang === 'ml' ? 'സ്റ്റോക്ക് അറിയിപ്പുകൾ' : 'Alerts & communications', icon: Bell },
    { id: 'settings', label: getTranslation(lang, 'settings'), sub: lang === 'ml' ? 'മാനേജ്മെന്റ് ക്രമീകരണങ്ങൾ' : 'System preferences', icon: Settings },
  ];

  const handleSelect = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  return (
    <div id="mobile-hamburger-container" className="md:hidden flex items-center pr-1 select-none">
      <button
        onClick={() => setIsOpen(true)}
        id="hamburger-trigger-btn"
        className="p-2 rounded-xl text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:bg-slate-100 dark:hover:bg-slate-750 transition-all outline-none relative"
        style={{ minWidth: '44px', minHeight: '44px' }} // Prevent tiny touch areas
      >
        <Menu className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Dark backing overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
            />

            {/* Slide-out drawer panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-150 dark:border-slate-800 shadow-2xl flex flex-col justify-between"
            >
              <div className="p-4 flex flex-col h-full overflow-hidden">
                {/* Header inside drawer */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <Grid className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                      {lang === 'ml' ? 'ദ്രുത മെനു' : 'Quick Menu'}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg text-slate-405 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Main scrollable body panel */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                  {/* Extended console features */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">
                      {lang === 'ml' ? 'മെയിൻ കൺട്രോൾ' : 'Extended Features'}
                    </span>
                    <div className="space-y-1.5">
                      {extraItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelect(item.id)}
                            className={`w-full flex items-center gap-3 rounded-xl p-2.5 text-left transition-colors cursor-pointer outline-none border ${
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-150 font-medium'
                                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className={`p-1.5 rounded-lg flex-shrink-0 ${isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-550'}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 flex items-center justify-between min-w-0">
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold leading-none text-slate-900 dark:text-slate-100 mb-0.5 truncate">{item.label}</p>
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-none truncate">{item.sub}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Language switcher in Hamburger Drawer */}
                {setLang && (
                  <div className="mb-4 pt-3 border-t border-slate-100 dark:border-slate-800 select-none shrink-0">
                    <span className="text-[9.5px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5">Language / ഭാഷ</span>
                    <div className="flex bg-slate-100 dark:bg-slate-801 p-1 rounded-xl border border-slate-200 dark:border-slate-750">
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`flex-1 text-[10.5px] font-semibold py-1.5 rounded-lg transition-colors cursor-pointer ${
                          lang === 'en'
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        🇬🇧 English
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('ml')}
                        className={`flex-1 text-[10.5px] font-semibold py-1.5 rounded-lg transition-colors cursor-pointer ${
                          lang === 'ml'
                            ? 'bg-white dark:bg-slate-700 text-teal-650 dark:text-teal-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        🇮🇳 മലയാളം
                      </button>
                    </div>
                  </div>
                )}

                {/* Footer in mobile drawer */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 shrink-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-505" />
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-455">
                      {lang === 'ml' ? 'ഓഫ്‌ലൈൻ മോഡ് സജീവം' : 'Offline mode active'}
                    </span>
                  </div>
                  <div className="rounded-xl bg-orange-50/60 dark:bg-orange-950/15 border border-orange-100/50 dark:border-orange-900/25 p-2 flex gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 text-orange-555 flex-shrink-0 mt-0.5" />
                    <p className="text-[9px] text-orange-800 dark:text-orange-300 leading-snug">
                      {lang === 'ml' 
                        ? 'വിവരങ്ങൾ സുരക്ഷിതമായി സൂക്ഷിക്കാൻ പേജുകൾ നിരീക്ഷണത്തിലാണെന്ന് ഉറപ്പുവരുത്തുക.' 
                        : 'Remember to back up your inventory sheets.'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
