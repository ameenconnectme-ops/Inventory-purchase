import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Plus, 
  Edit2, 
  Check, 
  X, 
  Box, 
  Warehouse, 
  Search, 
  Tag, 
  ArrowUpRight,
  ChevronRight,
  Sliders,
  Sparkles,
  Map,
  Grid,
  Barcode,
  Clock,
  Trash2,
  Filter,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ListFilter,
  Activity
} from 'lucide-react';
import { Product, Warehouse as WarehouseType, InventoryItem, ScanLog } from '../types';
import { Language, getTranslation } from '../translations';
import CameraModal from './CameraModal';

interface WarehousesViewProps {
  warehouses: WarehouseType[];
  products: Product[];
  inventoryItems: InventoryItem[];
  onAddWarehouse: (wh: WarehouseType) => void;
  onUpdateWarehouse: (id: string, updatedData: Partial<WarehouseType>) => void;
  onDeleteWarehouse?: (id: string) => void;
  onAdjustStock: (productId: string, variantId: string, warehouseId: string, diffQty: number, type: 'IN' | 'OUT' | 'DAMAGED', reason: string) => void;
  onUpdateMapping: (productId: string, variantId: string, warehouseId: string, shelf: string, rack: string) => void;
  lang?: Language;
  scanLogs?: ScanLog[];
  onClearScanLogs?: () => void;
  onSelectProduct?: (productId: string) => void;
}

export default function WarehousesView({
  warehouses,
  products,
  inventoryItems,
  onAddWarehouse,
  onUpdateWarehouse,
  onDeleteWarehouse,
  onAdjustStock,
  onUpdateMapping,
  lang = 'en',
  scanLogs = [],
  onClearScanLogs = () => {},
  onSelectProduct = () => {}
}: WarehousesViewProps) {
  
  // Tab/Selection States
  const [activeSubTab, setActiveSubTab] = useState<'warehouses' | 'scans'>('warehouses');
  const [selectedWhId, setSelectedWhId] = useState<string | null>(warehouses[0]?.id || null);
  const [scanSearchQuery, setScanSearchQuery] = useState('');
  const [scanFilter, setScanFilter] = useState<'all' | 'matched' | 'unregistered'>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  
  // Warehouse forms
  const [isAddingWh, setIsAddingWh] = useState(false);
  const [newWhName, setNewWhName] = useState('');
  const [newWhCode, setNewWhCode] = useState('');
  const [newWhLoc, setNewWhLoc] = useState('');

  // Warehouse direct edit IDs
  const [editingWhId, setEditingWhId] = useState<string | null>(null);
  const [editWhName, setEditWhName] = useState('');
  const [editWhCode, setEditWhCode] = useState('');
  const [editWhLoc, setEditWhLoc] = useState('');

  // Product mapping form
  const [isMappingProduct, setIsMappingProduct] = useState(false);
  const [mapProductId, setMapProductId] = useState('');
  const [mapVariantId, setMapVariantId] = useState('');
  const [mapQty, setMapQty] = useState<number>(0);
  const [mapShelf, setMapShelf] = useState('');
  const [mapRack, setMapRack] = useState('');

  // Direct editing of mapped stock in warehouse
  const [editingMappingKey, setEditingMappingKey] = useState<string | null>(null); // "productId-variantId"
  const [editMapQty, setEditMapQty] = useState<number>(0);
  const [editMapShelf, setEditMapShelf] = useState('');
  const [editMapRack, setEditMapRack] = useState('');

  // Search product in list
  const [productSearchQuery, setProductSearchQuery] = useState('');

  // Barcode integration scanner state
  const [isMappingScannerOpen, setIsMappingScannerOpen] = useState(false);
  const [scanMessage, setScanMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const handleMappingScanSuccess = (scannedText: string) => {
    if (!scannedText) return;

    // 1. Check if scanned text corresponds to a Warehouse Code
    const matchedWarehouse = warehouses.find(
      w => w.code.toUpperCase() === scannedText.toUpperCase() || w.id === scannedText
    );
    if (matchedWarehouse) {
      setSelectedWhId(matchedWarehouse.id);
      setScanMessage({
        text: `Switched Location: Active branch set to "${matchedWarehouse.name}" (${matchedWarehouse.code})!`,
        type: 'success'
      });
      setTimeout(() => setScanMessage(null), 6000);
      return;
    }

    // 2. Check if scanned text is a Product Barcode, SKU, or variation SKU
    const matchedProduct = products.find(
      p => p.barcode === scannedText || p.sku === scannedText || p.variants.some(v => v.sku === scannedText)
    );
    if (matchedProduct) {
      const matchedVariant = matchedProduct.variants.find(v => v.sku === scannedText) || matchedProduct.variants[0];
      
      // Check if it's already mapped to the current selected warehouse
      const existingMapping = inventoryItems.find(
        item => item.warehouseId === selectedWhId && item.productId === matchedProduct.id && item.variantId === matchedVariant.id
      );

      if (existingMapping) {
        // Highlight in local warehouse query
        setProductSearchQuery(matchedProduct.name);
        setScanMessage({
          text: `Located: "${matchedProduct.name} - ${matchedVariant.size}" is found at Shelf: "${existingMapping.shelf || 'Unhoused'}", Rack: "${existingMapping.rack || 'Unhoused'}". Current Stock Level is ${existingMapping.stockQuantity} units.`,
          type: 'success'
        });
        
        // Expose edit fields
        setEditingMappingKey(`${existingMapping.productId}-${existingMapping.variantId}`);
        setEditMapQty(existingMapping.stockQuantity);
        setEditMapShelf(existingMapping.shelf || '');
        setEditMapRack(existingMapping.rack || '');
      } else {
        // Prepare allocation
        setIsMappingProduct(true);
        setMapProductId(matchedProduct.id);
        setTimeout(() => {
          setMapVariantId(matchedVariant?.id || '');
        }, 50);
        setScanMessage({
          text: `New Mapping: Selected "${matchedProduct.name} - ${matchedVariant?.size}". Ready to allocate to this warehouse. Please specify Shelf & Rack info below!`,
          type: 'info'
        });
      }
      setTimeout(() => setScanMessage(null), 8500);
      return;
    }

    // 3. Check if scanned text is a Shelf Tag or coordinate mapping
    if (
      scannedText.toUpperCase().startsWith('SHELF') || 
      scannedText.toLowerCase().includes('shelf') || 
      scannedText.toLowerCase().includes('rack')
    ) {
      if (isMappingProduct) {
        // Try parsing e.g. "SHELF-E4-R2"
        const parts = scannedText.split('-');
        if (parts.length >= 2) {
          setMapShelf(parts[0].trim());
          if (parts[1]) setMapRack(parts[1].trim());
        } else {
          setMapShelf(scannedText);
        }
        setScanMessage({
          text: `Auto-filled Shelf coordinates: "${scannedText}" of the allocation form.`,
          type: 'success'
        });
      } else {
        setScanMessage({
          text: `Scanned storage location coordinate: "${scannedText}". Start adding stock mapping first to link structured products.`,
          type: 'info'
        });
      }
      setTimeout(() => setScanMessage(null), 7000);
      return;
    }

    // 4. Default raw scanned serial
    setScanMessage({
      text: `Code captured: "${scannedText}" is unregistered. Associate a product to this code in Products tab, or check other codes!`,
      type: 'error'
    });
    setTimeout(() => setScanMessage(null), 6500);
  };

  const currentSelectedWh = warehouses.find(w => w.id === selectedWhId);

  // Filtered inventory items for selected warehouse
  const itemsInSelectedWh = inventoryItems.filter(item => item.warehouseId === selectedWhId);

  // Pre-load variant dropdown on mapProductId change
  const selectedProductObj = products.find(p => p.id === mapProductId);
  React.useEffect(() => {
    if (selectedProductObj && selectedProductObj.variants.length > 0) {
      setMapVariantId(selectedProductObj.variants[0].id);
    } else {
      setMapVariantId('');
    }
  }, [mapProductId]);

  // Handle warehouse add
  const handleAddNewWh = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWhName.trim() || !newWhCode.trim() || !newWhLoc.trim()) return;

    const newWh: WarehouseType = {
      id: `wh-main-${Date.now()}`,
      name: newWhName.trim(),
      code: newWhCode.trim().toUpperCase(),
      location: newWhLoc.trim()
    };
    onAddWarehouse(newWh);
    
    // Clear and collapse
    setNewWhName('');
    setNewWhCode('');
    setNewWhLoc('');
    setIsAddingWh(false);
    setSelectedWhId(newWh.id); // Auto-select new warehouse
  };

  // Start edit warehouse mode
  const startEditingWh = (wh: WarehouseType, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering selection
    setEditingWhId(wh.id);
    setEditWhName(wh.name);
    setEditWhCode(wh.code);
    setEditWhLoc(wh.location);
  };

  // Save warehouse edit
  const saveWhEdit = (e: React.FormEvent, whId: string) => {
    e.preventDefault();
    if (!editWhName.trim() || !editWhCode.trim() || !editWhLoc.trim()) return;

    onUpdateWarehouse(whId, {
      name: editWhName.trim(),
      code: editWhCode.trim().toUpperCase(),
      location: editWhLoc.trim()
    });
    setEditingWhId(null);
  };

  // Start editing mapped product stock
  const startEditingProductMapping = (item: InventoryItem) => {
    setEditingMappingKey(`${item.productId}-${item.variantId}`);
    setEditMapQty(item.stockQuantity);
    setEditMapShelf(item.shelf || '');
    setEditMapRack(item.rack || '');
  };

  // Save product stock editing
  const saveProductMappingEdit = (productId: string, variantId: string, currentQty: number) => {
    if (!selectedWhId) return;

    // Calculate diff for stock adjust
    const diff = editMapQty - currentQty;
    if (diff !== 0) {
      onAdjustStock(
        productId,
        variantId,
        selectedWhId,
        diff,
        diff > 0 ? 'IN' : 'OUT',
        lang === 'ml' ? 'വെയർഹൗസ് വ്യൂ വഴി വിവരങ്ങൾ തിരുത്തി' : 'Manual stock adjustment via warehouse screen'
      );
    }

    // Update physical coordinates (Shelf/Rack)
    onUpdateMapping(productId, variantId, selectedWhId, editMapShelf, editMapRack);
    
    // reset
    setEditingMappingKey(null);
  };

  // Handle map new product submission
  const handleMapProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWhId || !mapProductId || !mapVariantId) return;

    // Adjust stock (adds item if new)
    onAdjustStock(
      mapProductId,
      mapVariantId,
      selectedWhId,
      mapQty,
      'IN',
      lang === 'ml' ? 'വെയർഹൗസ് വ്യൂ വഴി ഉൽപ്പന്നം ചേർത്തു' : 'Assigned product to warehouse location allocation'
    );

    // Save shelf and rack positioning
    if (mapShelf || mapRack) {
      onUpdateMapping(mapProductId, mapVariantId, selectedWhId, mapShelf, mapRack);
    }

    // reset
    setMapProductId('');
    setMapVariantId('');
    setMapQty(0);
    setMapShelf('');
    setMapRack('');
    setIsMappingProduct(false);
  };

  // Install custom preset helper
  const loadPresetWh = (preset: { name: string; code: string; loc: string }) => {
    const freshWh: WarehouseType = {
      id: `wh-preset-${Date.now()}`,
      name: preset.name,
      code: preset.code,
      location: preset.loc
    };
    onAddWarehouse(freshWh);
    setSelectedWhId(freshWh.id);
  };

  // Scan logs helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyText = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const totalScans = scanLogs.length;
  const matchedScans = scanLogs.filter(log => log.status === 'MATCHED');
  const unregisteredScans = scanLogs.filter(log => log.status === 'UNREGISTERED');
  const matchRate = totalScans > 0 ? Math.round((matchedScans.length / totalScans) * 100) : 0;

  const filteredScanLogs = scanLogs.filter(log => {
    const matchesSearch = 
      log.scannedText.toLowerCase().includes(scanSearchQuery.toLowerCase()) ||
      (log.matchedProductName && log.matchedProductName.toLowerCase().includes(scanSearchQuery.toLowerCase())) ||
      (log.matchedProductSku && log.matchedProductSku.toLowerCase().includes(scanSearchQuery.toLowerCase()));
    
    if (scanFilter === 'matched') {
      return matchesSearch && log.status === 'MATCHED';
    }
    if (scanFilter === 'unregistered') {
      return matchesSearch && log.status === 'UNREGISTERED';
    }
    return matchesSearch;
  });

  return (
    <div id="warehouses-control-view-main" className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Warehouse className="h-6 w-6 text-emerald-600 dark:text-emerald-450" />
            <span>
              {lang === 'ml' ? 'സംഭരണശാലകളും ലൊക്കേഷനുകളും' : 'Warehouse & Locations'}
            </span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ml' 
              ? 'വെയർഹൗസുകൾ നിയന്ത്രിക്കുക, ലഭ്യമായ ഉൽപ്പന്നങ്ങളുടെ വിവരങ്ങൾ നിരീക്ഷിക്കുക, ലൊക്കേഷൻ മാപ്പ് ചെയ്യുക.'
              : 'Add and edit warehouses, review products inside each warehouse, and instantly manage local stocks.'
            }
          </p>
        </div>
        {activeSubTab === 'warehouses' && (
          <button
            onClick={() => setIsAddingWh(!isAddingWh)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
          >
            {isAddingWh ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{isAddingWh ? (lang === 'ml' ? 'വേണ്ട' : 'Cancel') : `+ ${lang === 'ml' ? 'സംഭരണശാല ചേർക്കുക' : 'Add Warehouse'}`}</span>
          </button>
        )}
      </div>

      {/* Sub tabs switcher for Locations vs Barcode Scans logs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl max-w-sm border border-slate-200 dark:border-slate-750 select-none">
        <button
          type="button"
          onClick={() => setActiveSubTab('warehouses')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-[11px] font-extrabold py-2 rounded-lg transition-all cursor-pointer outline-none ${
            activeSubTab === 'warehouses'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Warehouse className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-450" />
          <span>{lang === 'ml' ? 'സംഭരണശാലകൾ' : 'Locations'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('scans')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-[11px] font-extrabold py-2 rounded-lg transition-all cursor-pointer outline-none ${
            activeSubTab === 'scans'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Barcode className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-450" />
          <span className="flex items-center gap-1">
            <span>{lang === 'ml' ? 'സ്കാൻ ലോഗുകൾ' : 'Scan Logs'}</span>
            {unregisteredScans.length > 0 && (
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </span>
        </button>
      </div>

      {/* Conditionally render active subtab */}
      {activeSubTab === 'warehouses' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Locations List and Add Form details (lg:col-span-4 or 5) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Collapse/Add New Warehouse Block */}
          <AnimatePresence>
            {isAddingWh && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md"
              >
                <form onSubmit={handleAddNewWh} className="p-4 space-y-3.5 text-left">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h4 className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1">
                      <Plus className="h-4 w-4 text-emerald-600" />
                      {lang === 'ml' ? 'വെയർഹൗസ് രജിസ്ട്രേഷൻ' : 'Register New Warehouse'}
                    </h4>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                        {lang === 'ml' ? 'സ്ഥാപനത്തിന്റെ പേര്' : 'Warehouse Name'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={lang === 'ml' ? 'ഉദാ. കോട്ടയം ഡിപ്പോ' : 'e.g. Kozhikode Spices Hub'}
                        value={newWhName}
                        onChange={e => setNewWhName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 font-medium focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                          {lang === 'ml' ? 'യൂണീക് കോഡ്' : 'Location Code'}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. KL-KKD-1"
                          value={newWhCode}
                          onChange={e => setNewWhCode(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 font-bold focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                          {lang === 'ml' ? 'വിലാസം / സ്ഥലം' : 'Address Location'}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Calicut Bypass, Kerala"
                          value={newWhLoc}
                          onChange={e => setNewWhLoc(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Check className="h-4 w-4" />
                    <span>{lang === 'ml' ? 'വിവരങ്ങൾ രജിസ്റ്റർ ചെയ്യുക' : 'Save & Active Location'}</span>
                  </button>

                  {/* Quick Installer Suggestions inside drawer */}
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-1.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                       Presets Loader (തയ്യാറാക്കിയ ഓപ്ഷനുകൾ)
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {[
                        { name: "Kozhikode Wholesale Spices", code: "KL-KKD-8", loc: "Valayanad, Calicut, Kerala" },
                        { name: "Sabarimala Hillside Warehouse", code: "KL-PTA-3", loc: "Pathanamthitta Road, Kerala" },
                        { name: "Wayanad Coffee Bean Logistics", code: "KL-WYD-9", loc: "Meppadi Reserve Hub, Wayanad" }
                      ].map((preset, pIdx) => {
                        const exists = warehouses.some(w => w.code === preset.code);
                        if (exists) return null;
                        return (
                          <button
                            type="button"
                            key={pIdx}
                            onClick={() => loadPresetWh(preset)}
                            className="w-full flex items-center justify-between text-[10px] hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-750 font-medium text-slate-700 dark:text-slate-350 text-left cursor-pointer"
                          >
                            <span>📍 {preset.name} ({preset.code})</span>
                            <span className="text-emerald-600 font-extrabold text-[9px] uppercase">+ Install</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Warehouses Cards Deck */}
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest block">
              🏫 {lang === 'ml' ? 'സംഭരണശാലകളുടെ ലിസ്റ്റ്' : 'Auditing Locations Deck'}
            </span>

            {warehouses.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center text-slate-400">
                <MapPin className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-bold">No warehouses stored in the workspace registry.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {warehouses.map((wh) => {
                  const isSelected = wh.id === selectedWhId;
                  const isEditing = wh.id === editingWhId;
                  
                  // Count of items inside
                  const itemCount = inventoryItems.filter(item => item.warehouseId === wh.id).length;
                  const stockSum = inventoryItems
                    .filter(item => item.warehouseId === wh.id)
                    .reduce((sum, item) => sum + item.stockQuantity, 0);

                  return (
                    <div
                      key={wh.id}
                      onClick={() => !isEditing && setSelectedWhId(wh.id)}
                      className={`relative overflow-hidden cursor-pointer p-4 rounded-2xl border transition-all text-left group ${
                        isSelected 
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-500/80 shadow-md ring-2 ring-emerald-500/10' 
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-805 hover:bg-slate-50/50 dark:hover:bg-slate-850'
                      }`}
                    >
                      {/* Selection accent indicator */}
                      {isSelected && (
                        <div className="absolute top-0 right-0 bottom-0 w-1.5 bg-emerald-600" />
                      )}

                      {isEditing ? (
                        <form onSubmit={(e) => saveWhEdit(e, wh.id)} className="space-y-3" onClick={e => e.stopPropagation()}>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 uppercase">Warehouse Name</label>
                            <input
                              type="text"
                              required
                              value={editWhName}
                              onChange={e => setEditWhName(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 dark:text-slate-100 font-bold outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase">Location Code</label>
                              <input
                                type="text"
                                required
                                value={editWhCode}
                                onChange={e => setEditWhCode(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 dark:text-slate-100 uppercase"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase">Address / Town</label>
                              <input
                                type="text"
                                required
                                value={editWhLoc}
                                onChange={e => setEditWhLoc(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 dark:text-slate-100"
                              />
                            </div>
                          </div>
                          
                          <div className="flex gap-1.5 justify-end pt-1">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setEditingWhId(null); }}
                              className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300 font-bold px-2.5 py-1.5 rounded-lg transition-transform hover:scale-95"
                            >
                              {lang === 'ml' ? 'വേണ്ട' : 'Cancel'}
                            </button>
                            <button
                              type="submit"
                              className="text-[10px] bg-emerald-650 hover:bg-emerald-700 text-white font-bold px-3.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" />
                              <span>{lang === 'ml' ? 'സേവ്' : 'Save'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div>
                          {/* Warehouse Row Label Header */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/55 text-emerald-800 dark:text-emerald-400 border border-emerald-250 dark:border-emerald-900/40 px-2 py-0.5 rounded-md leading-none uppercase shrink-0 font-mono">
                                {wh.code}
                              </span>
                              <h4 className="text-xs font-black text-slate-900 dark:text-slate-150 group-hover:text-emerald-650 dark:group-hover:text-emerald-400 transition-colors truncate max-w-[140px] leading-tight">
                                {wh.name}
                              </h4>
                            </div>
                            
                            {/* Action Buttons Row */}
                            <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={(e) => startEditingWh(wh, e)}
                                className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                                title="Edit warehouse details"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              {onDeleteWarehouse && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm(
                                      lang === 'ml'
                                        ? `തീർച്ചയായും ഈ സംഭരണശാല നീക്കം ചെയ്യണോ?`
                                        : `Are you sure you want to delete "${wh.name}"? All inventory stocks recorded at this location will be purged.`
                                    )) {
                                      onDeleteWarehouse(wh.id);
                                      if (selectedWhId === wh.id) {
                                        const remaining = warehouses.filter(w => w.id !== wh.id);
                                        setSelectedWhId(remaining[0]?.id || null);
                                      }
                                    }
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                                  title="Decommission warehouse branch"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Location pin address details */}
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1 leading-tight select-none">
                            <MapPin className="h-3 w-3 text-slate-400 inline mt-0.5 shrink-0" />
                            <span className="truncate">{wh.location}</span>
                          </p>

                          {/* Quick Capacity stats indicators */}
                          <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-405 font-mono select-none">
                            <span className="font-sans">
                              {lang === 'ml' ? 'സ്റ്റോക്കിലുള്ളവ' : 'Products stored'}: <strong className="text-slate-700 dark:text-slate-300 font-bold">{itemCount} items</strong>
                            </span>
                            <span>
                              Σ: <strong className="text-emerald-650 dark:text-emerald-455 font-extrabold">{stockSum.toLocaleString()} units</strong>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Nested Product details in warehouse (lg:col-span-8 or 7) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main header block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4 text-left">
            
            {/* Context title block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block leading-3">
                  📦 PRODUCTS INSIDE THE STORAGE FACILITY
                </span>
                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 mt-1 flex items-center gap-1.5">
                  <Map className="h-4.5 w-4.5 text-emerald-650 dark:text-emerald-400" />
                  <span>
                    {currentSelectedWh ? currentSelectedWh.name : (lang === 'ml' ? 'ഒരു സംഭരണശാല തിരഞ്ഞെടുക്കുക' : 'Select a Warehouse')}
                  </span>
                </h3>
              </div>

              {currentSelectedWh && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMappingScannerOpen(true)}
                    className="flex items-center gap-1.5 text-[11px] font-black text-indigo-700 bg-indigo-50 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-900/50 px-2.5 py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-all cursor-pointer active:scale-95 shrink-0"
                    title="Scan any barcode, SKU, Warehouse tag or Shelf ID to locate or allocate items instantly"
                  >
                    <Barcode className="h-3.5 w-3.5" />
                    <span>{lang === 'ml' ? 'ലിങ്ക് സ്കാൻ ചെയ്യുക' : '🔗 Scan & Link Asset'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMappingProduct(!isMappingProduct)}
                    className="flex items-center gap-1 text-[11px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition-all cursor-pointer"
                  >
                    {isMappingProduct ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                    <span>{isMappingProduct ? (lang === 'ml' ? 'വേണ്ട' : 'Cancel') : `+ ${lang === 'ml' ? 'ഉൽപ്പന്നം ചേർക്കുക' : 'Add Stock Mapping'}`}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Warehouse select fallback placeholder */}
            {!selectedWhId ? (
              <div className="py-12 text-center text-slate-400 select-none">
                <Warehouse className="h-12 w-12 mx-auto mb-3 text-slate-200" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Click a Warehouse Location on the Left</h4>
                <p className="text-[10.5px] text-slate-455 mt-1.5 max-w-sm mx-auto">Please click any regional branch from the auditing locations deck to display its mapped product SKU index alongside shelf configuration slots.</p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Real-time Scan Action Feedback Banner */}
                {scanMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs text-left ${
                      scanMessage.type === 'success'
                        ? 'bg-emerald-50/55 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/45 text-emerald-800 dark:text-emerald-400'
                        : scanMessage.type === 'info'
                        ? 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-200/60 dark:border-indigo-900/45 text-indigo-800 dark:text-indigo-400'
                        : 'bg-rose-50/50 dark:bg-rose-950/15 border-rose-200/60 dark:border-rose-900/30 text-rose-800 dark:text-rose-400'
                    }`}
                  >
                    <div className={`p-1 px-1.5 rounded-md font-extrabold uppercase text-[9px] leading-none shrink-0 ${
                      scanMessage.type === 'success' ? 'bg-emerald-200/60 dark:bg-emerald-900/40' : scanMessage.type === 'info' ? 'bg-indigo-200/60 dark:bg-indigo-900/40' : 'bg-rose-200/60'
                    }`}>
                      {lang === 'ml' ? 'സ്കാൻ ഫലങ്ങൾ' : 'Scan Feed'}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold leading-relaxed">{scanMessage.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScanMessage(null)}
                      className="text-slate-400 hover:text-slate-600 dark:text-slate-505 pointer-events-auto shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                )}

                {/* Collapsible map product form */}
                <AnimatePresence>
                  {isMappingProduct && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl"
                    >
                      <form onSubmit={handleMapProductSubmit} className="p-4 space-y-3">
                        <span className="text-[9.5px] font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-200 dark:border-slate-750">
                          Assign registered SKU Stock Mapping to this warehouse
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Choose product */}
                          <div>
                            <label className="text-[10px] font-bold text-slate-655 uppercase">{lang === 'ml' ? 'ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക' : 'Select Product'}</label>
                            <select
                              required
                              value={mapProductId}
                              onChange={e => setMapProductId(e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs px-2.5 py-1.8 rounded-lg mt-0.5 text-slate-800 dark:text-slate-200 outline-none"
                            >
                              <option value="">-- Choose --</option>
                              {products.map(p => (
                                <option key={p.id} value={p.id}>{p.brand} - {p.name}</option>
                              ))}
                            </select>
                          </div>

                          {/* Choose variant */}
                          <div>
                            <label className="text-[10px] font-bold text-slate-655 uppercase">{lang === 'ml' ? 'വേരിയന്റ് (വലിപ്പം/നിറം)' : 'Select Variant'}</label>
                            <select
                              required
                              disabled={!mapProductId}
                              value={mapVariantId}
                              onChange={e => setMapVariantId(e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs px-2.5 py-1.8 rounded-lg mt-0.5 disabled:opacity-50 text-slate-800 dark:text-slate-200 outline-none"
                            >
                              <option value="">-- Choose Variant --</option>
                              {selectedProductObj?.variants.map(v => (
                                <option key={v.id} value={v.id}>{v.size} / {v.color} (SKU: {v.sku})</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Inventory specifications */}
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-slate-655 uppercase">{lang === 'ml' ? 'ആരംഭ സ്റ്റോക്ക്' : 'Initial Qty'}</label>
                            <input
                              type="number"
                              min="0"
                              required
                              value={mapQty === 0 ? '' : mapQty}
                              onChange={e => setMapQty(Math.max(0, parseInt(e.target.value) || 0))}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-2.5 py-1.5 rounded-lg mt-0.5 outline-none font-bold"
                              placeholder="e.g. 24"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-655 uppercase">Shelf Row</label>
                            <input
                              type="text"
                              value={mapShelf}
                              onChange={e => setMapShelf(e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-2.5 py-1.5 rounded-lg mt-0.5 uppercase"
                              placeholder="e.g. Shelf C3"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-655 uppercase">Rack Drawer</label>
                            <input
                              type="text"
                              value={mapRack}
                              onChange={e => setMapRack(e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-705 text-xs px-2.5 py-1.5 rounded-lg mt-0.5 uppercase"
                              placeholder="e.g. Rack 4"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-xs transition-colors cursor-pointer"
                        >
                          + {lang === 'ml' ? 'സ്ഥലം അലോക്കേറ്റ് ചെയ്യുക' : 'Create Location Allocation Log'}
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Local search helper inside detailed warehouse view */}
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={lang === 'ml' ? 'ഈ റൂമിലെ ഉൽപ്പന്നങ്ങൾ തിരയുക...' : 'Search items inside this specific warehouse...'}
                    value={productSearchQuery}
                    onChange={e => setProductSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 text-xs pl-9 pr-4 py-2 rounded-xl text-slate-850 dark:text-slate-100 outline-none focus:bg-white"
                  />
                  {productSearchQuery && (
                    <button onClick={() => setProductSearchQuery('')} className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600">Clear</button>
                  )}
                </div>

                {/* List products inside selected warehouse */}
                {itemsInSelectedWh.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-850/60 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400">
                    <Box className="h-8 w-8 mx-auto mb-2 text-slate-350" />
                    <p className="text-xs font-bold leading-none">No active SKU stock mapping registered here.</p>
                    <p className="text-[10px] text-slate-455 mt-1">Tap the button above to assign products and input active inventory stocks for {currentSelectedWh?.name}.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                    {itemsInSelectedWh
                      .filter(item => {
                        const prod = products.find(p => p.id === item.productId);
                        if (!prod) return false;
                        const matchText = `${prod.name} ${prod.sku} ${prod.brand} ${item.shelf} ${item.rack}`.toLowerCase();
                        return matchText.includes(productSearchQuery.toLowerCase());
                      })
                      .map((item) => {
                        const prod = products.find(p => p.id === item.productId);
                        const variant = prod?.variants.find(v => v.id === item.variantId);
                        
                        if (!prod || !variant) return null;

                        const isEditingMapping = editingMappingKey === `${item.productId}-${item.variantId}`;

                        return (
                          <div
                            key={item.id}
                            className="p-3.5 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-150 dark:border-slate-802 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              {/* Product Image fallback thumbnail */}
                              <div className="h-10 w-10 bg-slate-200 dark:bg-slate-750 rounded-lg flex items-center justify-center shrink-0 text-slate-505 overflow-hidden">
                                {prod.images && prod.images[0] ? (
                                  <img src={prod.images[0]} alt={prod.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <Box className="h-4.5 w-4.5" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">
                                  {prod.brand}
                                </span>
                                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">
                                  {prod.name}
                                </h5>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="text-[10px] font-bold text-emerald-650 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.2 rounded">
                                    {variant.size} / {variant.color}
                                  </span>
                                  <span className="text-[9.5px] font-mono text-slate-500 dark:text-slate-400">
                                    SKU: {variant.sku}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Mapping configurations details */}
                            {isEditingMapping ? (
                              <div className="w-full md:w-auto bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-220 dark:border-slate-750 flex flex-col gap-2 shrink-0 md:max-w-xs">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">Edit stock specs in {currentSelectedWh?.code}</span>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <label className="text-[8.5px] font-bold text-slate-500 block">Quantity</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={editMapQty}
                                      onChange={e => setEditMapQty(Math.max(0, parseInt(e.target.value) || 0))}
                                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-2 py-1 rounded font-bold"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[8.5px] font-bold text-slate-500 block">Shelf</label>
                                    <input
                                      type="text"
                                      value={editMapShelf}
                                      onChange={e => setEditMapShelf(e.target.value)}
                                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 text-xs px-2 py-1 rounded uppercase"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[8.5px] font-bold text-slate-500 block">Rack</label>
                                    <input
                                      type="text"
                                      value={editMapRack}
                                      onChange={e => setEditMapRack(e.target.value)}
                                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 text-xs px-2 py-1 rounded uppercase"
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-1 justify-end pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingMappingKey(null)}
                                    className="p-1 px-2.5 text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded text-slate-600 dark:text-slate-300 font-bold"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveProductMappingEdit(item.productId, item.variantId, item.stockQuantity)}
                                    className="p-1 px-2.5 text-[10px] bg-teal-605 text-white rounded font-bold hover:bg-teal-700"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-3 shrink-0 self-end md:self-auto border-t md:border-t-0 border-slate-200/50 pt-2 md:pt-0">
                                
                                {/* Coords coordinate tags */}
                                <div className="text-right font-mono text-[10.5px]">
                                  <div className="text-slate-800 dark:text-slate-200 font-extrabold flex items-center gap-1">
                                    <span className="text-slate-400">📍</span>
                                    <span>{item.shelf || (lang === 'ml' ? 'ഷെൽഫ് ക്രമീകരിച്ചിട്ടില്ല' : 'No Shelf')}</span>
                                  </div>
                                  <div className="text-slate-400 dark:text-slate-455 text-[9.5px]">
                                    {item.rack || (lang === 'ml' ? 'അലമാര ഇല്ല' : 'No Rack')}
                                  </div>
                                </div>

                                {/* Stock Badge */}
                                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 text-center min-w-[75px]">
                                  <div className="text-xs font-black text-slate-900 dark:text-slate-150">
                                    {item.stockQuantity}
                                  </div>
                                  <div className="text-[8.5px] text-slate-400 uppercase font-bold tracking-wider leading-none mt-0.5">
                                    {lang === 'ml' ? 'സ്റ്റോക്ക്' : 'Units'}
                                  </div>
                                </div>

                                {/* Edit Stocks Trigger */}
                                <button
                                  type="button"
                                  onClick={() => startEditingProductMapping(item)}
                                  className="text-[10px] font-bold text-slate-655 hover:text-emerald-600 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-750 px-2.5 py-1.8 rounded-xl cursor-pointer"
                                  title="Edit stock/location inside this facility"
                                >
                                  {lang === 'ml' ? 'മാറ്റുക' : 'Edit'}
                                </button>
                              </div>
                            )}

                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    ) : (
      <div id="scans-log-panel-container" className="space-y-6">
        
        {/* 1. Statistics Cards Block */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Total Captured scans */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                {lang === 'ml' ? 'ആകെ സ്കാനുകൾ' : 'Total Audited Scans'}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-slate-900 dark:text-slate-100">{totalScans}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">log entries</span>
              </div>
            </div>
            <div className="h-12 w-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/30">
              <Activity className="h-6 w-6" />
            </div>
          </div>

          {/* Card 2: SKU Match Rate */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                {lang === 'ml' ? 'മാച്ചിങ് നിരക്ക്' : 'Product Match Rate'}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-slate-900 dark:text-slate-100">{matchRate}%</span>
                <span className="text-xs text-emerald-600 dark:text-emerald-450 font-bold">
                  {matchedScans.length} of {totalScans}
                </span>
              </div>
            </div>
            <div className="h-12 w-12 bg-blue-50 dark:bg-blue-950/40 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-450 border border-blue-100 dark:border-blue-900/30">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>

          {/* Card 3: Unregistered Codes warning */}
          <div className={`bg-white dark:bg-slate-900 border ${unregisteredScans.length > 0 ? 'border-amber-450/75 dark:border-amber-900/60 shadow-xs' : 'border-slate-200 dark:border-slate-800'} rounded-2xl p-5 shadow-xs flex items-center justify-between`}>
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                {lang === 'ml' ? 'അജ്ഞാതമായവ' : 'Unregistered Serials'}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-3xl font-black ${unregisteredScans.length > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'}`}>{unregisteredScans.length}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">needs registration</span>
              </div>
            </div>
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center border ${
              unregisteredScans.length > 0
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-150 dark:border-slate-755'
            }`}>
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>

        </div>

        {/* 2. Search & Filters Bar */}
        <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={scanSearchQuery}
              onChange={(e) => setScanSearchQuery(e.target.value)}
              placeholder={lang === 'ml' ? 'കോഡ്, ഉൽപ്പന്നത്തിന്റെ പേര് ഉപയോഗിച്ച് തിരയുക...' : 'Search by code, SKU, or product...'}
              className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            {scanSearchQuery && (
              <button 
                type="button"
                onClick={() => setScanSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Status Filter */}
            <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-750 text-xs">
              <button
                type="button"
                onClick={() => setScanFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer outline-none ${
                  scanFilter === 'all'
                    ? 'bg-slate-100 dark:bg-slate-700 text-slate-950 dark:text-white'
                    : 'text-slate-450 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setScanFilter('matched')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer outline-none ${
                  scanFilter === 'matched'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-extrabold'
                    : 'text-slate-450 hover:text-slate-750 dark:text-slate-400'
                }`}
              >
                Matched SKU
              </button>
              <button
                type="button"
                onClick={() => setScanFilter('unregistered')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer outline-none ${
                  scanFilter === 'unregistered'
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 font-extrabold'
                    : 'text-slate-450 hover:text-slate-755 dark:text-slate-400'
                }`}
              >
                Unregistered
              </button>
            </div>

            {/* Clear log history button with dynamic double-confirm */}
            <div className="h-8 flex items-center">
              {confirmClearOpen ? (
                <div className="bg-rose-50 dark:bg-rose-950/25 border border-rose-150 dark:border-rose-900/30 px-3 py-1.5 rounded-xl flex items-center gap-2">
                  <span className="text-[10px] text-rose-655 dark:text-rose-455 font-black uppercase tracking-wider">
                    {lang === 'ml' ? 'ഉറപ്പാണോ?' : 'Confirm Clear?'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearScanLogs();
                      setConfirmClearOpen(false);
                    }}
                    className="bg-rose-600 hover:bg-rose-750 text-white text-[9.5px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    Yes, Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="bg-slate-200 dark:bg-slate-700 text-slate-750 dark:text-slate-350 hover:text-slate-900 text-[9.5px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={totalScans === 0}
                  onClick={() => setConfirmClearOpen(true)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border outline-none ${
                    totalScans === 0
                      ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 text-slate-400'
                      : 'text-rose-655 dark:text-rose-400 bg-white dark:bg-slate-800 hover:bg-rose-50/50 dark:hover:bg-rose-950/10 border-slate-202 dark:border-slate-750 hover:border-rose-200 dark:hover:border-rose-900/40 active:scale-95 cursor-pointer'
                  }`}
                  title="Clear scanned history entries"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ml' ? 'വിവരങ്ങൾ മായ്ക്കുക' : 'Clear History'}</span>
                </button>
              )}
            </div>

          </div>

        </div>

        {/* 3. Main Scanning Logs Feed */}
        <div className="space-y-3.5">
          
          {filteredScanLogs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl py-12 px-6 text-center shadow-xs">
              <Barcode className="h-12 w-12 text-slate-300 dark:text-slate-655 mx-auto mb-3.5" />
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                {lang === 'ml' ? 'സ്കാൻ ലോഗുകളൊന്നും കണ്ടെത്തിയില്ല' : 'No scanning log entries found'}
              </h4>
              <p className="text-xs text-slate-450 dark:text-slate-550 max-w-md mx-auto mt-1">
                {scanSearchQuery || scanFilter !== 'all'
                  ? (lang === 'ml' 
                     ? 'നിങ്ങൾ നൽകിയ ഫിൽട്ടർ മാറ്റാൻ ദയവായി മറ്റൊന്ന് തിരഞ്ഞെടുക്കുക.'
                     : 'Try broadening your search text keywords or resetting status category filters.')
                  : (lang === 'ml' 
                     ? 'മൊബൈൽ കോൺസോളിലെയോ ഹെഡ് ബാറിലെയോ വെബ്ക്യാം സ്കാനിംഗ് ബട്ടൺ ഉപയോഗിച്ച് ഏതെങ്കിലും ബാർകോഡ് സ്കാൻ ചെയ്യുക.'
                     : 'Simulate barcode scanning using the FAB trigger button in the main console bar to capture data.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              <AnimatePresence initial={false}>
                {filteredScanLogs.map((log) => {
                  const isMatched = log.status === 'MATCHED';
                  const formattedTime = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                  const formattedDate = new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                  
                  return (
                    <motion.div
                      key={log.id}
                      layoutId={log.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={`bg-white dark:bg-slate-900 border ${
                        isMatched 
                          ? 'border-slate-200 dark:border-slate-800/80 hover:border-emerald-300 dark:hover:border-emerald-900/40' 
                          : 'border-amber-202 dark:border-amber-900/30 bg-amber-50/5 hover:border-amber-350'
                      } rounded-2xl p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-200 shadow-xs group`}
                    >
                      
                      {/* Log details content: status icon, code, link */}
                      <div className="flex items-start md:items-center gap-3.5 flex-1 min-w-0">
                        
                        {/* Left: Status Icon visual */}
                        <div className={`p-2.5 rounded-xl shrink-0 ${
                          isMatched
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 border border-emerald-100/50 dark:border-emerald-900/20'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-450 border border-amber-100/50 dark:border-amber-900/20 animate-pulse'
                        }`}>
                          {isMatched ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                        </div>

                        {/* Info lines */}
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            
                            {/* Scanned string copier */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10.5px] font-bold text-slate-400 dark:text-slate-550 tracking-wider font-sans uppercase">Code:</span>
                              <button
                                type="button"
                                onClick={() => handleCopyText(log.id, log.scannedText)}
                                className="font-mono text-xs font-extrabold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-250 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-all group-hover:bg-slate-150 select-text outline-none cursor-pointer"
                                title="Click to copy scan info"
                              >
                                <span>{log.scannedText}</span>
                                {copiedId === log.id ? (
                                  <span className="text-[8px] text-emerald-600 font-extrabold uppercase py-0.5 px-1 bg-emerald-50 dark:bg-emerald-950 rounded">Copied!</span>
                                ) : (
                                  <span className="text-[9.5px] text-slate-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">📋</span>
                                )}
                              </button>
                            </div>

                            {/* Match Indicator Tag */}
                            <span className={`text-[9.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              isMatched
                                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                            }`}>
                              {isMatched ? (lang === 'ml' ? 'ലഭ്യമാണ്' : 'Registered SKU') : (lang === 'ml' ? 'രജിസ്റ്റർ ചെയ്യാത്തത്' : 'Unregistered')}
                            </span>

                          </div>

                          {/* Associated SKU profile with corresponding direct deep route button */}
                          {isMatched ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200 tracking-tight truncate">
                                {log.matchedProductName}
                              </span>
                              <span className="text-xs text-slate-400 dark:text-slate-505 font-mono">
                                ({log.matchedProductSku})
                              </span>
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500 dark:text-slate-450 font-medium">
                              {lang === 'ml' 
                                ? 'ഈ ഇൻവെന്ററി കോഡുമായി പൊരുത്തപ്പെടുന്ന ഉൽപ്പ്ന്ന വിവരങ്ങൾ സിസ്റ്റത്തിലില്ല.'
                                : 'Serial number scanned. Create a product with this barcode to map instantly.'}
                            </p>
                          )}

                        </div>

                      </div>

                      {/* Right side: Timestamp & Deep routing detail links */}
                      <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-slate-100 dark:border-slate-800/80 pt-3.5 md:pt-0 gap-2 mt-2 md:mt-0 shrink-0">
                        
                        {/* Timestamp labels */}
                        <div className="text-left md:text-right font-sans">
                          <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center md:justify-end gap-1" title={log.timestamp}>
                            <Clock className="h-3 w-3 text-slate-400" />
                            <span>{formattedTime}</span>
                          </div>
                          <div className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-550">
                            {formattedDate}
                          </div>
                        </div>

                        {/* Jump route link if product matches */}
                        {isMatched && (
                          <button
                            type="button"
                            onClick={() => onSelectProduct(log.matchedProductId!)}
                            className="flex items-center gap-1 text-[10.5px] font-black text-emerald-655 dark:text-emerald-400 bg-slate-50 hover:bg-emerald-50 dark:bg-slate-800/50 dark:hover:bg-slate-800 px-3 py-2 rounded-xl border border-slate-202 dark:border-slate-750 hover:border-emerald-250 dark:hover:border-emerald-900/60 active:scale-95 transition-all outline-none cursor-pointer"
                          >
                            <span>{lang === 'ml' ? 'ഉൽപ്പന്നം കാണുക' : 'Link Detail'}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        )}

                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

        </div>

      </div>
    )}

    {/* Asset Mapping Camera Modal */}
    <CameraModal
      isOpen={isMappingScannerOpen}
      onClose={() => setIsMappingScannerOpen(false)}
      onScanSuccess={handleMappingScanSuccess}
      title="Asset Mapping & Location Linker"
      expectedType="barcode"
    />

  </div>
);
}
