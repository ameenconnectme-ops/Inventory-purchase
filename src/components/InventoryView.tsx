import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Warehouse, 
  History, 
  AlertTriangle, 
  MapPin, 
  ShieldAlert, 
  Clock, 
  X,
  Search,
  LayoutGrid,
  Edit3,
  HelpCircle,
  CheckCircle,
  Plus,
  ArrowRightLeft
} from 'lucide-react';
import { Product, Warehouse as WarehouseType, InventoryItem, StockHistoryLog, DamagedStockRecord } from '../types';
import { Language } from '../translations';

interface InventoryViewProps {
  products: Product[];
  warehouses: WarehouseType[];
  inventoryItems: InventoryItem[];
  stockLogs: StockHistoryLog[];
  damagedRecords: DamagedStockRecord[];
  onAdjustStock: (productId: string, variantId: string, warehouseId: string, diffQty: number, type: 'IN' | 'OUT' | 'DAMAGED', reason: string) => void;
  onAddDamageReport: (report: Omit<DamagedStockRecord, 'id' | 'reportedDate'>) => void;
  onUpdateMapping?: (productId: string, variantId: string, warehouseId: string, shelf: string, rack: string) => void;
  lang?: Language;
}

export default function InventoryView({
  products,
  warehouses,
  inventoryItems,
  stockLogs,
  damagedRecords,
  onAdjustStock,
  onAddDamageReport,
  onUpdateMapping,
  lang = 'en'
}: InventoryViewProps) {
  
  // Tab within Inventory Navigation (supports locator)
  const [innerTab, setInnerTab] = useState<'balances' | 'locator' | 'logs' | 'damage'>('balances');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [lowStockFilterOnly, setLowStockFilterOnly] = useState(false);

  // Locator Warehouse & highlight state
  const [locatorWarehouseId, setLocatorWarehouseId] = useState(warehouses[0]?.id || '');
  const [locatorSearch, setLocatorSearch] = useState('');
  const [isGuiderOpen, setIsGuiderOpen] = useState(true);

  // Remapping coordinates modal state
  const [mappingModalOpen, setMappingModalOpen] = useState(false);
  const [mappingItem, setMappingItem] = useState<InventoryItem | null>(null);
  const [targetShelf, setTargetShelf] = useState('');
  const [targetRack, setTargetRack] = useState('');

  // Quick Adjustment modals state
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [targetItem, setTargetItem] = useState<{ productId: string; variantId: string; warehouseId: string } | null>(null);
  const [adjustValue, setAdjustValue] = useState(10);
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT'>('IN');
  const [adjustReason, setAdjustReason] = useState('');

  // Damage filing state
  const [damageFormOpen, setDamageFormOpen] = useState(false);
  const [dmgProduct, setDmgProduct] = useState(products[0]?.id || '');
  const [dmgVariant, setDmgVariant] = useState(products[0]?.variants[0]?.id || '');
  const [dmgWarehouse, setDmgWarehouse] = useState(warehouses[0]?.id || '');
  const [dmgQty, setDmgQty] = useState(1);
  const [dmgReason, setDmgReason] = useState('Damaged during transport');

  // Multi-warehouse selection lists
  const currentDmgProductObj = products.find(p => p.id === dmgProduct);

  const filterItems = inventoryItems.filter(item => {
    const parentProd = products.find(p => p.id === item.productId);
    if (!parentProd) return false;

    const matchesSearch = 
      parentProd.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      parentProd.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parentProd.brand.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesWh = selectedWarehouseId ? item.warehouseId === selectedWarehouseId : true;
    const matchesAlert = lowStockFilterOnly ? item.stockQuantity <= item.lowStockThreshold : true;

    return matchesSearch && matchesWh && matchesAlert;
  });

  const handleQuickAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetItem) return;

    const modifier = adjustType === 'IN' ? adjustValue : -adjustValue;
    const reasonText = adjustReason || `${adjustType === 'IN' ? 'Stock In' : 'Stock Out'}`;
    
    onAdjustStock(
      targetItem.productId,
      targetItem.variantId,
      targetItem.warehouseId,
      modifier,
      adjustType,
      reasonText
    );

    setAdjustModalOpen(false);
    setTargetItem(null);
    setAdjustReason('');
    setAdjustValue(10);
  };

  const handleDamageFilingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dmgProduct || !dmgVariant || !dmgWarehouse || dmgQty <= 0) return;

    // File damaged stock
    onAddDamageReport({
      productId: dmgProduct,
      variantId: dmgVariant,
      productName: products.find(p => p.id === dmgProduct)?.name || 'Product',
      variantLabel: products.find(p => p.id === dmgProduct)?.variants.find(v => v.id === dmgVariant)?.sku || 'Standard Spec',
      warehouseId: dmgWarehouse,
      warehouseName: warehouses.find(w => w.id === dmgWarehouse)?.name || 'Central Bay',
      quantity: dmgQty,
      damageReason: dmgReason,
      status: 'REPORTED'
    });

    setDamageFormOpen(false);
    setDmgQty(1);
    setDmgReason('Pallet dampness or damage');
  };

  return (
    <div id="inventory-view-scaffolding" className="space-y-6">
      
      {/* View Header with tabs in simple words */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900 dark:text-slate-100 tracking-tight">Stock Levels & Activity</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">View stock balances, adjustment history logs, and file damaged items.</p>
        </div>

        {/* Simplified Toggle Controls */}
        <div className="flex space-x-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit flex-wrap">
          <button
            onClick={() => setInnerTab('balances')}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all outline-none flex items-center gap-1.5 cursor-pointer ${
              innerTab === 'balances' 
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-100 shadow-xs' 
                : 'text-slate-500 hover:text-slate-950 dark:hover:text-slate-200'
            }`}
          >
            <Warehouse className="h-4 w-4" /> Current Stock
          </button>
          <button
            onClick={() => setInnerTab('locator')}
            id="locator-map-subtab-btn"
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all outline-none flex items-center gap-1.5 cursor-pointer ${
              innerTab === 'locator' 
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-100 shadow-xs' 
                : 'text-teal-605 dark:text-teal-400 font-bold hover:text-teal-800 dark:hover:text-teal-250 bg-teal-50/50 dark:bg-teal-950/15'
            }`}
          >
            <LayoutGrid className="h-4 w-4 text-teal-600 dark:text-teal-450" /> 📍 Placement Map
          </button>
          <button
            onClick={() => setInnerTab('logs')}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all outline-none flex items-center gap-1.5 cursor-pointer ${
              innerTab === 'logs' 
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-100 shadow-xs' 
                : 'text-slate-500 hover:text-slate-950 dark:hover:text-slate-200'
            }`}
          >
            <History className="h-4 w-4" /> History Log
          </button>
          <button
            onClick={() => setInnerTab('damage')}
            id="damaged-logs-subtab-btn"
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all outline-none flex items-center gap-1.5 cursor-pointer ${
              innerTab === 'damage' 
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-100 shadow-xs' 
                : 'text-slate-500 hover:text-slate-950 dark:hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="h-4 w-4" /> Damaged Items
          </button>
        </div>
      </div>

      {/* Core Body switcher */}
      {innerTab === 'balances' && (
        <div className="space-y-4">
          
          {/* Controls row */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-center">
            
            {/* Search */}
            <div className="flex-1 relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-slate-50/65 dark:bg-slate-800 pl-4 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-705 text-slate-800 dark:text-slate-100 focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-150 transition-all font-medium"
              />
            </div>

            {/* Warehouse Dropdown */}
            <select
              value={selectedWarehouseId}
              onChange={(e) => setSelectedWarehouseId(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2 rounded-xl text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors cursor-pointer"
              style={{ colorScheme: 'dark' }}
            >
              <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Locations</option>
              {warehouses.map(wh => (
                <option key={wh.id} value={wh.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                  {wh.name} ({wh.code})
                </option>
              ))}
            </select>

            {/* Low stock filter toggle */}
            <button
              onClick={() => setLowStockFilterOnly(!lowStockFilterOnly)}
              style={{ minHeight: '38px' }}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition-all flex items-center gap-2 cursor-pointer outline-none ${
                lowStockFilterOnly 
                  ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-900 text-amber-800 dark:text-amber-400 font-bold' 
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className={`h-4 w-4 ${lowStockFilterOnly ? 'text-amber-600' : 'text-slate-400'}`} />
              Low Stock Only
            </button>

          </div>

          {/* Balances Responsive Grid Layout: Cards for mobile, Table for tablet */}
          {/* Mobile view cards */}
          <div className="sm:hidden space-y-3.5">
            {filterItems.map(item => {
              const prod = products.find(p => p.id === item.productId);
              const variant = prod?.variants.find(v => v.id === item.variantId);
              const wh = warehouses.find(w => w.id === item.warehouseId);
              const isAlert = item.stockQuantity <= item.lowStockThreshold;

              return (
                <div 
                  key={item.id}
                  className={`bg-white dark:bg-slate-900 border rounded-xl p-4 space-y-2 transition-all ${
                    isAlert ? 'border-amber-250 bg-amber-50/10 dark:bg-amber-950/20 shadow-xs' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">{prod?.sku}</span>
                    <span className="text-xs bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300 font-semibold px-2 py-0.5">{wh?.code}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">{prod?.name}</h4>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1 font-mono">Specs: {variant?.size} / {variant?.color}</p>
                    {item.shelf && item.rack ? (
                      <div className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold border border-teal-150 dark:border-teal-900/50 mt-1.5">
                        📍 {item.shelf} • {item.rack}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 italic mt-1">No shelf mapped</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-slate-155 dark:border-slate-800 pt-2 mt-2">
                    <div className="text-left">
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">In-Stock</span>
                      <span className={`text-sm font-extrabold font-mono ${isAlert ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'}`}>
                        {item.stockQuantity} items
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setTargetItem({ productId: item.productId, variantId: item.variantId, warehouseId: item.warehouseId });
                        setAdjustModalOpen(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg transition-transform active:scale-95 cursor-pointer outline-none"
                    >
                      Change Stock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tablet & Desktop Layout larger tables */}
          <div className="hidden sm:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-150 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  <th className="py-3 px-4">PRODUCT / CODE</th>
                  <th className="py-3 px-4">LOCATION</th>
                  <th className="py-3 px-4">VARIANT</th>
                  <th className="py-3 px-4 text-center">STOCK LEVEL</th>
                  <th className="py-3 px-4 text-center">LIMIT ALERT</th>
                  <th className="py-3 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filterItems.map(item => {
                  const prod = products.find(p => p.id === item.productId);
                  const variant = prod?.variants.find(v => v.id === item.variantId);
                  const wh = warehouses.find(w => w.id === item.warehouseId);
                  const isAlert = item.stockQuantity <= item.lowStockThreshold;

                  return (
                    <tr 
                      key={item.id}
                      className={`border-b last:border-b-0 border-slate-100 dark:border-slate-800/80 transition-colors ${
                        isAlert ? 'bg-amber-50/20 dark:bg-amber-955/10' : 'hover:bg-slate-50/40 dark:hover:bg-slate-850/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod?.images[0]}
                            alt={prod?.name}
                            className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-slate-800 dark:text-slate-100 block truncate max-w-[170px]">{prod?.name}</span>
                            <span className="text-[9px] text-slate-450 dark:text-slate-500 font-mono font-bold block">{prod?.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-650 dark:text-slate-300 font-medium">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{wh?.name} ({wh?.code})</span>
                          </div>
                          {item.shelf && item.rack ? (
                            <span className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md border border-teal-200 dark:border-teal-900/50 mt-1 max-w-fit">
                              📍 {item.shelf} • {item.rack}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 mt-0.5 block italic">No shelf mapped</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {variant?.size} / {variant?.color}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                          isAlert ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}>
                          {item.stockQuantity} items
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-slate-400 dark:text-slate-500">
                        {item.lowStockThreshold} items
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setTargetItem({ productId: item.productId, variantId: item.variantId, warehouseId: item.warehouseId });
                            setAdjustModalOpen(true);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg active:scale-95 transition-transform"
                          style={{ minHeight: '32px' }}
                        >
                          Change Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Under tab: Storage Cabinet Locator Map */}
      {innerTab === 'locator' && (() => {
        const standardShelves = ['Shelf D1', 'Shelf C3', 'Shelf B2', 'Shelf B1', 'Shelf A1'];
        const activeWhItems = inventoryItems.filter(item => item.warehouseId === locatorWarehouseId);
        const existingShelves = Array.from(new Set(activeWhItems.map(i => i.shelf).filter(Boolean))) as string[];
        const allShelves = Array.from(new Set([...standardShelves, ...existingShelves])).sort((a,b) => b.localeCompare(a));

        const standardRacks = ['Rack 1', 'Rack 2', 'Rack 3', 'Rack 4', 'Rack 5', 'Rack 6', 'Rack 8'];
        const existingRacks = Array.from(new Set(activeWhItems.map(i => i.rack).filter(Boolean))) as string[];
        const allRacks = Array.from(new Set([...standardRacks, ...existingRacks])).sort((a,b) => a.localeCompare(b, undefined, {numeric: true}));

        return (
          <div id="visual-locator-scaffold" className="space-y-6">
            
            {/* Simple-word Tutorial Banner for anyone to understand */}
            {isGuiderOpen && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-teal-50/80 dark:bg-teal-950/20 border border-teal-250 dark:border-teal-900 rounded-2xl p-4 relative"
              >
                <button 
                  type="button"
                  onClick={() => setIsGuiderOpen(false)}
                  className="absolute top-4 right-4 text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-250 cursor-pointer"
                  title="Hide helpful guide"
                >
                  <X className="h-4 w-4" />
                </button>
                
                <div className="flex gap-3">
                  <div className="p-2.5 bg-teal-100 dark:bg-teal-900/45 text-teal-800 dark:text-teal-400 rounded-xl h-fit">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div className="space-y-1 pr-6 text-left">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-sans tracking-tight">🗺️ Storage Slot Finder - Simple for Everyone!</h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                      Welcome! To make it extremely easy to manage our warehouse stocks, this digital board shows exactly where each food or grocery pack is stored (like <strong>Warehouse A, Shelf B2, Rack 5</strong>). Anyone can work this like real life cards!
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      <div className="bg-white/85 dark:bg-slate-900/60 p-2 rounded-xl border border-teal-100 dark:border-teal-905/50">
                        <span className="text-[10px] uppercase font-mono font-bold text-teal-700 dark:text-teal-400 block">⚡ Step 1: Search</span>
                        <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-1">Type food name in the finder bar. The shelf slot will start pulsing with a neon green light!</p>
                      </div>
                      <div className="bg-white/85 dark:bg-slate-900/60 p-2 rounded-xl border border-teal-100 dark:border-teal-905/50">
                        <span className="text-[10px] uppercase font-mono font-bold text-teal-700 dark:text-teal-400 block">📍 Step 2: Navigate</span>
                        <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-1">Walk directly to the physical storage bay matching the Shelf and Rack shown on screen.</p>
                      </div>
                      <div className="bg-white/85 dark:bg-slate-900/60 p-2 rounded-xl border border-teal-100 dark:border-teal-905/50">
                        <span className="text-[10px] uppercase font-mono font-bold text-teal-700 dark:text-teal-400 block">🔁 Step 3: Rearrange</span>
                        <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-1">Found a better place? Tap "Shift Shelf" on the item card to change shelf coordinates in 2 clicks!</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Locator settings menu controls */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              
              {/* Find/Highlight search block */}
              <div className="w-full md:w-96 relative text-left">
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 block mb-1.5">
                  🔍 TYPE A PRODUCT NAME TO LOCATE LITERALLY
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={locatorSearch}
                    onChange={(e) => setLocatorSearch(e.target.value)}
                    placeholder="Search e.g. Atta, Amul Ghee, Salt..."
                    className="w-full bg-slate-50/70 dark:bg-slate-800 pl-3.5 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500/20 font-bold"
                  />
                  {locatorSearch ? (
                    <button 
                      type="button" 
                      onClick={() => setLocatorSearch('')} 
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <Search className="h-4 w-4 text-slate-400 absolute right-3 top-3 shrink-0" />
                  )}
                </div>
              </div>

              {/* Warehouse Drawer Selector */}
              <div className="w-full md:w-auto shrink-0 flex flex-wrap gap-2 text-left">
                <div className="w-full md:w-72">
                  <label className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-550 block mb-1.5">
                    🏢 Selected Digital Facility
                  </label>
                  <select
                    value={locatorWarehouseId}
                    onChange={(e) => setLocatorWarehouseId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-850 dark:text-slate-150 font-bold focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
                    style={{ colorScheme: 'dark' }}
                  >
                    {warehouses.map(wh => (
                      <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                    ))}
                  </select>
                </div>
              </div>
              
            </div>

            {/* Grid Container */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 md:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-left">
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-tight">
                    📦 Physical Cabinets: {warehouses.find(w => w.id === locatorWarehouseId)?.name}
                  </h3>
                  <p className="text-[10px] text-slate-450 dark:text-slate-550">
                    Visual shelves rows (vertical elevation) and Racks columns (horizontal segments).
                  </p>
                </div>
                
                {locatorSearch && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-150 dark:border-emerald-900/50 font-mono animate-bounce">
                    🌟 Search Highlight Active
                  </div>
                )}
              </div>

              {/* Physical Shelving Rack Board */}
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[950px] space-y-3.5 pr-2">
                  
                  {/* Rack Segment headers */}
                  <div className="grid grid-cols-[120px_repeat(7,1fr)] gap-3 pl-3 text-center">
                    <div className="text-left text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider self-center">Aisle / Shelf</div>
                    {allRacks.slice(0, 7).map(rackName => (
                      <div key={rackName} className="text-[10px] font-extrabold text-slate-650 dark:text-slate-350 bg-slate-50 dark:bg-slate-850 py-1.5 rounded-lg border border-slate-150 dark:border-slate-800 font-mono">
                        🏢 {rackName}
                      </div>
                    ))}
                  </div>

                  {/* Shelves draw */}
                  {allShelves.map(shelfName => (
                    <div key={shelfName} className="grid grid-cols-[120px_repeat(7,1fr)] gap-3 items-stretch">
                      
                      {/* Vertical Shelf marker */}
                      <div className="bg-slate-100 dark:bg-slate-850 text-slate-800 dark:text-slate-200 text-xs font-extrabold px-3 py-6 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-center items-start shadow-xs gap-1">
                        <span className="text-[9px] uppercase tracking-widest text-slate-400 dark:text-slate-500 block">HEIGHT</span>
                        <span className="truncate max-w-full font-bold">{shelfName}</span>
                      </div>

                      {/* Columns loops */}
                      {allRacks.slice(0, 7).map(rackName => {
                        const cellItems = activeWhItems.filter(
                          item => item.shelf === shelfName && item.rack === rackName
                        );

                        // Match checking
                        const isHighlighted = locatorSearch && cellItems.some(i => {
                          const p = products.find(prod => prod.id === i.productId);
                          if (!p) return false;
                          const t = locatorSearch.toLowerCase();
                          return (
                            p.name.toLowerCase().includes(t) ||
                            p.sku.toLowerCase().includes(t) ||
                            p.brand.toLowerCase().includes(t) ||
                            p.barcode.toLowerCase().includes(t)
                          );
                        });

                        return (
                          <div 
                            key={rackName}
                            className={`min-h-[145px] rounded-2xl border p-2 flex flex-col justify-between transition-all relative ${
                              isHighlighted 
                                ? 'bg-emerald-500/[0.04] dark:bg-emerald-950/20 border-emerald-500 ring-4 ring-emerald-500/20 animate-pulse' 
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700'
                            }`}
                          >
                            {/* Matching highlight banner */}
                            {isHighlighted && (
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[8px] font-extrabold bg-emerald-600 dark:bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm select-none z-10 whitespace-nowrap">
                                🎯 HERE IT IS!
                              </span>
                            )}

                            {cellItems.length > 0 ? (
                              <div className="space-y-1.5 flex flex-col flex-1 justify-between">
                                <div className="space-y-1">
                                  {cellItems.map(item => {
                                    const prod = products.find(p => p.id === item.productId);
                                    const variant = prod?.variants.find(v => v.id === item.variantId);
                                    const isLow = item.stockQuantity <= item.lowStockThreshold;

                                    return (
                                      <div key={item.id} className="text-left bg-slate-50 dark:bg-slate-850/50 p-1 rounded-lg border border-slate-100 dark:border-slate-800/60 flex items-center gap-1.5 min-w-0">
                                        <img 
                                          src={prod?.images[0]} 
                                          referrerPolicy="no-referrer"
                                          alt={prod?.name} 
                                          className="h-7 w-7 rounded object-cover border border-slate-200 dark:border-slate-750 shrink-0 bg-white"
                                        />
                                        <div className="min-w-0 flex-1">
                                          <h4 className="text-[9px] font-bold text-slate-800 dark:text-slate-200 truncate leading-tight" title={prod?.name}>
                                            {prod?.name}
                                          </h4>
                                          <span className="text-[8px] font-mono text-slate-450 block truncate">{variant?.size}</span>
                                          <div className={`text-[9px] font-bold mt-0.5 ${
                                            isLow ? 'text-rose-600 dark:text-rose-450 font-black' : 'text-slate-650 dark:text-slate-350 font-medium'
                                          }`}>
                                            Stock: {item.stockQuantity} {isLow ? '⚠️' : ''}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setMappingItem(cellItems[0]);
                                    setTargetShelf(shelfName);
                                    setTargetRack(rackName);
                                    setMappingModalOpen(true);
                                  }}
                                  className="w-full bg-slate-55 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:hover:bg-teal-900/30 dark:hover:text-teal-400 text-slate-450 text-[8px] font-bold py-1 rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer outline-none"
                                >
                                  <ArrowRightLeft className="h-2 w-2" /> Shift Shelf
                                </button>
                              </div>
                            ) : (
                              <div className="flex-1 flex flex-col justify-center items-center text-slate-350 dark:text-slate-750 py-4 border border-dashed border-slate-100 dark:border-slate-800/80 rounded-xl bg-slate-50/20 dark:bg-slate-850/10 hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-all select-none">
                                <Plus className="h-3.5 w-3.5 opacity-50 mb-1" />
                                <span className="text-[8px] font-bold uppercase tracking-wider font-mono">Empty Slot</span>
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  ))}

                </div>
              </div>

              {/* Legends explanation strip */}
              <div className="flex flex-wrap gap-4 pt-3 border-t border-slate-200 dark:border-slate-850 text-[10px] text-slate-500 dark:text-slate-450 text-left">
                <span className="font-bold text-slate-400 block pb-1 md:pb-0">LEGEND:</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 inline-block shadow-2xs"></span> Occupied Position (Full Items)</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500/10 border border-emerald-500 inline-block"></span> Pulsing Target (Matches search input)</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 border border-dashed border-slate-300 dark:border-slate-700 rounded inline-block"></span> Open compartment slot</span>
                <span className="flex items-center gap-1.5"><span>⚠️</span> Low levels at slot</span>
              </div>

            </div>

          </div>
        );
      })()}

      {/* Under tab: Logs */}
      {innerTab === 'logs' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-850/50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">All Transactions</span>
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono px-2 py-0.5 rounded uppercase font-bold">Auditing</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-150 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Product & Code</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-center">Adjustment</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Operator</th>
                </tr>
              </thead>
              <tbody>
                {stockLogs.map(log => (
                  <tr key={log.id} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800 font-normal">
                    <td className="py-3 px-4 font-mono text-slate-400 dark:text-slate-500 text-[11px] whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{new Date(log.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded tracking-wider uppercase ${
                        log.type === 'IN' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400' :
                        log.type === 'OUT' ? 'bg-blue-100 dark:bg-blue-955/40 text-blue-805 dark:text-blue-400' : 'bg-rose-100 dark:bg-rose-955/40 text-rose-800 dark:text-rose-400 animate-pulse'
                      }`}>
                        {log.type === 'IN' ? 'Stock In (+)' : log.type === 'OUT' ? 'Stock Out (-)' : 'Damaged'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      <div>{log.productName}</div>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-normal font-mono block">Specs: {log.variantLabel}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-mono font-medium">
                      {log.warehouseName}
                    </td>
                    <td className="py-3 px-4 text-center font-bold font-mono text-slate-850 dark:text-slate-150">
                      <span className={log.quantity > 0 ? 'text-emerald-600 dark:text-emerald-450' : 'text-slate-905 dark:text-slate-200'}>
                        {log.quantity > 0 ? `+${log.quantity}` : log.quantity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-[180px] truncate" title={log.reason}>
                      {log.reason}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-450 font-medium whitespace-nowrap">
                      {log.operator}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Under tab: Damaged stock ledger */}
      {innerTab === 'damage' && (
        <div className="space-y-4">
          
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Damaged Items List</h3>
            <button
              onClick={() => setDamageFormOpen(true)}
              id="file-damage-report-btn"
              style={{ minHeight: '44px' }}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer outline-none active:scale-95 transition-transform"
            >
              <ShieldAlert className="h-4 w-4" /> Report Damages
            </button>
          </div>

          <div id="damage-ledger-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {damagedRecords.map(rc => (
              <div 
                key={rc.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex gap-4 hover:border-rose-100 dark:hover:border-rose-950 transition-colors"
              >
                <div className="h-10 w-10 bg-rose-50 dark:bg-rose-955/20 rounded-xl text-rose-600 dark:text-rose-450 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">{rc.productName}</h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono ${
                      rc.status === 'WRITTEN_OFF' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' : 'bg-red-50 dark:bg-red-955/20 text-red-700 dark:text-red-400 animate-pulse'
                    }`}>
                      {rc.status}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    Specs: {rc.variantLabel} | Location: <span className="font-semibold">{rc.warehouseName}</span>
                  </p>

                  <blockquote className="text-[11px] bg-slate-50 dark:bg-slate-850 border-l border-slate-200 dark:border-slate-750 rounded-r p-2 text-slate-600 dark:text-slate-400 font-normal leading-relaxed italic">
                    "{rc.damageReason}"
                  </blockquote>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono pt-1">
                    <span>Loss: <strong className="text-rose-600 dark:text-rose-400 font-bold">{rc.quantity} units</strong></span>
                    <span>{new Date(rc.reportedDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Adjust Stock Level Dialog Modal overlay */}
      <AnimatePresence>
        {adjustModalOpen && targetItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-150 dark:border-slate-800"
              id="quick-adjust-card-form"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Adjust Stock Levels</span>
                <button onClick={() => setAdjustModalOpen(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
              </div>

              <form onSubmit={handleQuickAdjustSubmit} className="space-y-4">
                
                {/* IN or OUT Direction Toggle */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Action</label>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setAdjustType('IN')}
                      className={`flex-1 text-xs font-bold py-2 rounded-lg transition-transform ${
                        adjustType === 'IN' 
                          ? 'bg-emerald-600 text-white shadow-xs' 
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Stock In (+)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustType('OUT')}
                      className={`flex-1 text-xs font-bold py-2 rounded-lg transition-transform ${
                        adjustType === 'OUT' 
                          ? 'bg-blue-600 text-white shadow-xs' 
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Stock Out (-)
                    </button>
                  </div>
                </div>

                {/* Adjust Volume */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Quantity To Add/Remove *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={adjustValue || ''}
                    onChange={(e) => setAdjustValue(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl block text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                  />
                </div>

                {/* Adjust Reason */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Reason *</label>
                  <input
                    type="text"
                    required
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    placeholder="e.g. Kyoto Supplier Batch #INV-1102"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl block text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setAdjustModalOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-bold px-3 py-1.5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                    style={{ minHeight: '44px' }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Write-off Damaged Stock Form Modal overlay */}
      <AnimatePresence>
        {damageFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-150 dark:border-slate-800"
              id="damaged-stock-report-modal"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Report Damaged Stock</span>
                <button onClick={() => setDamageFormOpen(false)} className="text-slate-400 hover:text-slate-805"><X className="h-5 w-5 text-slate-400" /></button>
              </div>

              <form onSubmit={handleDamageFilingSubmit} className="space-y-4">
                
                {/* Pick Product */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product</label>
                  <select
                    value={dmgProduct}
                    onChange={(e) => {
                      setDmgProduct(e.target.value);
                      const currentObject = products.find(p => p.id === e.target.value);
                      if (currentObject && currentObject.variants[0]) {
                        setDmgVariant(currentObject.variants[0].id);
                      }
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                    style={{ colorScheme: 'dark' }}
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pick Variant */}
                {currentDmgProductObj && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Variant / Size</label>
                    <select
                      value={dmgVariant}
                      onChange={(e) => setDmgVariant(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      style={{ colorScheme: 'dark' }}
                    >
                      {currentDmgProductObj.variants.map(v => (
                        <option key={v.id} value={v.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                          {v.size} / {v.color} ({v.sku})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  {/* Pick Warehouse */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Location</label>
                    <select
                      value={dmgWarehouse}
                      onChange={(e) => setDmgWarehouse(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-805 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      style={{ colorScheme: 'dark' }}
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Damaged Quantity */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={dmgQty || ''}
                      onChange={(e) => setDmgQty(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-orange-500/50"
                    />
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Description of Damage *</label>
                  <textarea
                    value={dmgReason}
                    onChange={(e) => setDmgReason(e.target.value)}
                    required
                    placeholder="Provide details of damage..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs p-3 rounded-xl focus:bg-white dark:focus:bg-slate-800 h-20 resize-none text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-500/50"
                  />
                </div>

                <div className="bg-orange-50 dark:bg-orange-955/20 text-orange-900 dark:text-orange-300 border border-orange-100 dark:border-orange-900/30 p-3 rounded-lg text-[10px] flex gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-orange-600 dark:text-orange-500 shrink-0" />
                  <p className="leading-snug">Writing off these damaged items will immediately subtract them from the current stock level of the selected location.</p>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setDamageFormOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-bold px-3 py-1.5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                    style={{ minHeight: '44px' }}
                  >
                    Declare Damage Written-off
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* PHYSICAL PLACEMENT SLOT REMAPPING MODAL */}
        {mappingModalOpen && mappingItem && (() => {
          const prod = products.find(p => p.id === mappingItem.productId);
          const variant = prod?.variants.find(v => v.id === mappingItem.variantId);
          const currentWh = warehouses.find(w => w.id === mappingItem.warehouseId);

          return (
            <div id="position-change-modal-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl"
              >
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
                  <div className="flex items-center gap-1.5">
                    <LayoutGrid className="h-4.5 w-4.5 text-teal-600" />
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">Shift Physical Shelf</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setMappingModalOpen(false);
                      setMappingItem(null);
                    }}
                    className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (onUpdateMapping && mappingItem) {
                    onUpdateMapping(
                      mappingItem.productId,
                      mappingItem.variantId,
                      mappingItem.warehouseId,
                      targetShelf,
                      targetRack
                    );
                  }
                  setMappingModalOpen(false);
                  setMappingItem(null);
                }} className="p-4 space-y-4 text-left">
                  
                  {/* Item Description block */}
                  <div className="bg-slate-50 dark:bg-slate-850 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 flex gap-2.5">
                    <img
                      src={prod?.images[0]}
                      referrerPolicy="no-referrer"
                      alt={prod?.name}
                      className="h-9 w-9 object-cover rounded border border-slate-200 dark:border-slate-700 bg-white"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] bg-slate-200 dark:bg-slate-805 font-mono text-slate-500 font-bold px-1.5 py-0.5 rounded uppercase block w-fit mb-1">{prod?.sku}</span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{prod?.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Variant: {variant?.size} / {variant?.color} • Warehouse: {currentWh?.code}</p>
                    </div>
                  </div>

                  {/* Current position */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-teal-550/[0.02] border border-teal-100 dark:border-teal-900/30 p-2.5 rounded-xl">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">Now on Shelf:</span>
                      <span className="text-xs font-bold text-teal-700 dark:text-teal-400">📍 {mappingItem.shelf || 'None'}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">Now on Rack:</span>
                      <span className="text-xs font-bold text-teal-700 dark:text-teal-400">📍 {mappingItem.rack || 'None'}</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                    Change coordinates on our interactive virtual warehouse map. This will rearrange placement instantly across dashboards.
                  </p>

                  {/* Shelf Input Selection - fully editable text field with chip suggestions */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block flex justify-between items-center">
                      <span>Shelf Row / പ്ലാറ്റ്‌ഫോം</span>
                      <span className="text-[10px] text-slate-400 font-normal">Type or Tap preset below</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={targetShelf}
                      onChange={(e) => setTargetShelf(e.target.value)}
                      placeholder="e.g. Shelf A1"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-705 text-xs px-3 py-2 rounded-xl text-slate-850 dark:text-slate-150 font-bold outline-none"
                    />
                    <div className="flex flex-wrap gap-1 pt-1">
                      {['Shelf A1', 'Shelf B1', 'Shelf B2', 'Shelf C3', 'Shelf D1', 'Shelf E5'].map((sh) => (
                        <button
                          type="button"
                          key={sh}
                          onClick={() => setTargetShelf(sh)}
                          className={`text-[9.5px] font-bold px-2 py-1 rounded-lg border ${
                            targetShelf === sh
                              ? 'bg-teal-605 text-white border-teal-650'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                          }`}
                        >
                          {sh.replace('Shelf ', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rack Input Selection - fully editable text field with chip suggestions */}
                  <div className="space-y-1 mt-3">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block flex justify-between items-center">
                      <span>Rack Drawer / അലമാര വിവരങ്ങൾ</span>
                      <span className="text-[10px] text-slate-400 font-normal">Type or Tap preset below</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={targetRack}
                      onChange={(e) => setTargetRack(e.target.value)}
                      placeholder="e.g. Rack 1"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-705 text-xs px-3 py-2 rounded-xl text-slate-850 dark:text-slate-150 font-bold outline-none"
                    />
                    <div className="flex flex-wrap gap-1 pt-1">
                      {['Rack 1', 'Rack 2', 'Rack 3', 'Rack 4', 'Rack 5', 'Rack 6', 'Rack 7', 'Rack 8'].map((rk) => (
                        <button
                          type="button"
                          key={rk}
                          onClick={() => setTargetRack(rk)}
                          className={`text-[9.5px] font-bold px-2 py-1 rounded-lg border ${
                            targetRack === rk
                              ? 'bg-teal-605 text-white border-teal-650'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-205 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-755'
                          }`}
                        >
                          {rk.replace('Rack ', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Form actions */}
                  <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setMappingModalOpen(false);
                        setMappingItem(null);
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-bold px-3 py-1.5"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                      style={{ minHeight: '44px' }}
                    >
                      Save Coordinates
                    </button>
                  </div>

                </form>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

    </div>
  );
}
