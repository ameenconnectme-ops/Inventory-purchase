import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Layers, 
  LayoutDashboard, 
  Box, 
  Warehouse, 
  Settings, 
  AlertTriangle,
  Grid,
  TrendingUp,
  X,
  Package,
  Check,
  Sun,
  Moon
} from 'lucide-react';

import { 
  Product, 
  Category, 
  Warehouse as WarehouseType, 
  InventoryItem, 
  StockHistoryLog, 
  DamagedStockRecord, 
  SystemNotification,
  ScanLog
} from './types';

import { 
  INITIAL_CATEGORIES, 
  INITIAL_WAREHOUSES, 
  INITIAL_PRODUCTS, 
  INITIAL_INVENTORY_ITEMS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_DAMAGE_RECORDS, 
  INITIAL_STOCK_HISTORY 
} from './mockData';

// Modular Component imports
import { Language, getTranslation } from './translations';
import { Sidebar, BottomNav, HamburgerMenu } from './components/Navigation';
import FAB from './components/FAB';
import ManageWarehousesModal from './components/ManageWarehousesModal';
import CameraModal from './components/CameraModal';
import DashboardView from './components/DashboardView';
import ProductsView from './components/ProductsView';
import WarehousesView from './components/WarehousesView';
import CategoriesView from './components/CategoriesView';
import SettingsView from './components/SettingsView';
import NotificationsView from './components/NotificationsView';

const INITIAL_SCAN_LOGS: ScanLog[] = [
  {
    id: 'scan-init-1',
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    scannedText: '8901725181221', // Aashirvaad Whole Wheat Atta
    matchedProductId: 'prod-1',
    matchedProductName: 'Aashirvaad Whole Wheat Atta',
    matchedProductSku: 'AASH-ATTA-10K',
    status: 'MATCHED'
  },
  {
    id: 'scan-init-2',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    scannedText: 'QR-SHELF-OUT-B3',
    status: 'UNREGISTERED'
  },
  {
    id: 'scan-init-3',
    timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
    scannedText: '8901262010045', // Amul Cow Ghee
    matchedProductId: 'prod-2',
    matchedProductName: 'Amul Pure Cow Ghee',
    matchedProductSku: 'AMUL-GHEE-1L',
    status: 'MATCHED'
  },
  {
    id: 'scan-init-4',
    timestamp: new Date(Date.now() - 3600000 * 25).toISOString(),
    scannedText: '8906007281445', // Mustard Oil
    matchedProductId: 'prod-3',
    matchedProductName: 'Fortune Premium Kachi Ghani Mustard Oil',
    matchedProductSku: 'FORT-MUST-1L',
    status: 'MATCHED'
  }
];

export default function App() {
  // Appearance Dark/Light theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('lang') as Language) || 'ml';
  });

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Core Database States (persisted in localState/localStorage if needed, or reactive state)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>(INITIAL_WAREHOUSES);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(INITIAL_INVENTORY_ITEMS);
  const [stockLogs, setStockLogs] = useState<StockHistoryLog[]>(INITIAL_STOCK_HISTORY);
  const [damagedRecords, setDamagedRecords] = useState<DamagedStockRecord[]>(INITIAL_DAMAGE_RECORDS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>(() => {
    const saved = localStorage.getItem('scan_logs');
    return saved ? JSON.parse(saved) : INITIAL_SCAN_LOGS;
  });

  useEffect(() => {
    localStorage.setItem('scan_logs', JSON.stringify(scanLogs));
  }, [scanLogs]);

  // App layouts and Navigation States
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [activeOperator, setActiveOperator] = useState<string>('Ameen Admin');

  // Scanner & Dialogs State
  const [scannerOpen, setScannerOpen] = useState(false);
  const [quickStockOpen, setQuickStockOpen] = useState(false);
  const [manageWarehousesOpen, setManageWarehousesOpen] = useState(false);
  const [scannedFeedback, setScannedFeedback] = useState<string | null>(null);

  // Quick custom stock adjustment popup variables
  const [quickProdId, setQuickProdId] = useState('');
  const [quickVariantId, setQuickVariantId] = useState('');
  const [quickWhId, setQuickWhId] = useState('');
  const [quickQty, setQuickQty] = useState(5);
  const [quickType, setQuickType] = useState<'IN' | 'OUT'>('IN');

  const activeProductObj = products.find(p => p.id === quickProdId) || products[0];

  // Global counts
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;
  const depletedStocksCount = inventoryItems.filter(item => item.stockQuantity <= item.lowStockThreshold).length;

  // Sync variables on startup if necessary
  useEffect(() => {
    if (products.length > 0 && !quickProdId) {
      setQuickProdId(products[0].id);
      if (products[0].variants[0]) {
        setQuickVariantId(products[0].variants[0].id);
      }
      setQuickWhId(warehouses[0]?.id || '');
    }
  }, [products]);

  // Unified function to handle client-side stock adjustment with alerts auto-routing
  const handleAdjustStock = (
    productId: string,
    variantId: string,
    warehouseId: string,
    diffQty: number, // positive for receipt, negative for outtake/damage
    type: 'IN' | 'OUT' | 'DAMAGED',
    reason: string
  ) => {
    const parentProd = products.find(p => p.id === productId);
    const variantObj = parentProd?.variants.find(v => v.id === variantId);
    const whObj = warehouses.find(w => w.id === warehouseId);

    if (!parentProd || !variantObj || !whObj) return;

    // 1. Update the inventory item array
    let updatedItems = [...inventoryItems];
    const matchIndex = updatedItems.findIndex(
      item => item.productId === productId && item.variantId === variantId && item.warehouseId === warehouseId
    );

    let newWhQty = diffQty;

    if (matchIndex > -1) {
      const revisedVal = Math.max(0, updatedItems[matchIndex].stockQuantity + diffQty);
      newWhQty = revisedVal;
      updatedItems[matchIndex] = {
        ...updatedItems[matchIndex],
        stockQuantity: revisedVal
      };
    } else {
      // Create new inventory allocation tracking record if none exists yet
      newWhQty = Math.max(0, diffQty);
      updatedItems.push({
        id: `inv-${Date.now()}`,
        productId,
        variantId,
        warehouseId,
        stockQuantity: newWhQty,
        lowStockThreshold: 10
      });
    }

    setInventoryItems(updatedItems);

    // 2. Auto Stock Update: Re-calculate the cumulative catalog product's variant overall stocks field
    setProducts(prevProds => {
      return prevProds.map(p => {
        if (p.id === productId) {
          const revisedVariants = p.variants.map(v => {
            if (v.id === variantId) {
              // Sum stock levels for this variant across all warehouses
              const totalSum = updatedItems
                .filter(item => item.productId === productId && item.variantId === variantId)
                .reduce((sum, item) => sum + item.stockQuantity, 0);

              return {
                ...v,
                stock: totalSum
              };
            }
            return v;
          });
          return {
            ...p,
            variants: revisedVariants
          };
        }
        return p;
      });
    });

    // 3. Log into historical archive
    const newHistoryLog: StockHistoryLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      productId,
      productName: parentProd.name,
      variantLabel: `${variantObj.size} / ${variantObj.color}`,
      warehouseName: whObj.name,
      quantity: diffQty,
      type,
      reason,
      date: new Date().toISOString(),
      operator: activeOperator
    };
    setStockLogs(prev => [newHistoryLog, ...prev]);

    // 4. Low stock notification router
    const currentWhItem = updatedItems.find(
      item => item.productId === productId && item.variantId === variantId && item.warehouseId === warehouseId
    );
    
    if (currentWhItem && currentWhItem.stockQuantity <= currentWhItem.lowStockThreshold) {
      const lowStockAlert: SystemNotification = {
        id: `notif-auto-${Date.now()}`,
        type: 'LOW_STOCK',
        title: `Low Stock alert: ${parentProd.name}`,
        message: `Variant "${variantObj.size} / ${variantObj.color}" overall capacity in ${whObj.name} has fallen to ${currentWhItem.stockQuantity} units (Threshold: ${currentWhItem.lowStockThreshold}).`,
        date: new Date().toISOString(),
        read: false,
        severity: 'high'
      };
      setNotifications(prev => [lowStockAlert, ...prev]);
    }
  };

  // Add customized damage stock entry, log it & deduct warehouse quantity instantly
  const handleAddDamageReport = (report: Omit<DamagedStockRecord, 'id' | 'reportedDate'>) => {
    const parentProd = products.find(p => p.id === report.productId);
    const variantObj = parentProd?.variants.find(v => v.id === report.variantId);
    if (!parentProd || !variantObj) return;

    // Generate unique ID
    const newDamageLog: DamagedStockRecord = {
      ...report,
      id: `dmg-${Date.now()}`,
      reportedDate: new Date().toISOString()
    };

    setDamagedRecords(prev => [newDamageLog, ...prev]);

    // Perform immediate auto-stock deduction (negative diffQty)
    handleAdjustStock(
      report.productId,
      report.variantId,
      report.warehouseId,
      -report.quantity,
      'DAMAGED',
      `Damaged Written-off: ${report.damageReason}`
    );

    // Push notification alarm
    const damagedNotif: SystemNotification = {
      id: `notif-dmg-${Date.now()}`,
      type: 'DAMAGED',
      title: `Stock Written off: ${parentProd.name}`,
      message: `${report.quantity} broken/damaged units written off in ${report.warehouseName}. Reason: ${report.damageReason}.`,
      date: new Date().toISOString(),
      read: false,
      severity: 'medium'
    };
    setNotifications(prev => [damagedNotif, ...prev]);
  };

  // Edit existing damage stock entry, and adjust difference in stock levels
  const handleUpdateDamageReport = (damageId: string, updatedFields: Partial<DamagedStockRecord>) => {
    setDamagedRecords(prev => prev.map(rec => {
      if (rec.id === damageId) {
        if (updatedFields.quantity !== undefined && updatedFields.quantity !== rec.quantity) {
          const originalQty = rec.quantity;
          const newQty = updatedFields.quantity;
          const qtyDiff = originalQty - newQty;

          handleAdjustStock(
            rec.productId,
            rec.variantId,
            rec.warehouseId,
            qtyDiff,
            'DAMAGED',
            `Damage updated. Qty changed from ${originalQty} to ${newQty}.`
          );
        }
        return { ...rec, ...updatedFields };
      }
      return rec;
    }));
  };

  // Update shelf / rack physical storage positioning
  const handleUpdateMapping = (
    productId: string,
    variantId: string,
    warehouseId: string,
    shelf: string,
    rack: string
  ) => {
    setInventoryItems(prevItems => {
      return prevItems.map(item => {
        if (item.productId === productId && item.variantId === variantId && item.warehouseId === warehouseId) {
          return {
            ...item,
            shelf,
            rack
          };
        }
        return item;
      });
    });

    // Also push a helpful feed notification to the staff
    const prod = products.find(p => p.id === productId);
    const wh = warehouses.find(w => w.id === warehouseId);
    if (prod && wh) {
      const mappingNotif: SystemNotification = {
        id: `notif-map-${Date.now()}`,
        type: 'SYSTEM',
        title: `Shelf Mapped: ${prod.name}`,
        message: `Product physically moved to Shelf ${shelf.replace('Shelf ', '')} -> Rack ${rack.replace('Rack ', '')} in ${wh.name}.`,
        date: new Date().toISOString(),
        read: false,
        severity: 'low'
      };
      setNotifications(prev => [mappingNotif, ...prev]);
    }
  };

  // Register New Product SKU + auto-map zero values across warehouses
  const handleCreateProduct = (newProduct: Product, initialWarehouseId?: string) => {
    setProducts(prev => [newProduct, ...prev]);

    // Auto-map variations into default zero values for each warehouse to ensure perfect stock auditing
    const newAllocationRecords: InventoryItem[] = [];
    const targetWhId = initialWarehouseId || 'wh-main';
    const targetWhName = warehouses.find(wh => wh.id === targetWhId)?.name || 'Central Metro Warehouse';

    warehouses.forEach(wh => {
      newProduct.variants.forEach(v => {
        newAllocationRecords.push({
          id: `inv-auto-${Date.now()}-${wh.id}-${v.id}`,
          productId: newProduct.id,
          variantId: v.id,
          warehouseId: wh.id,
          stockQuantity: wh.id === targetWhId ? v.stock : 0, // put default stock in chosen warehouse, others start zero
          lowStockThreshold: 8
        });
      });
    });

    setInventoryItems(prev => [...prev, ...newAllocationRecords]);

    // Initial log
    const initialLog: StockHistoryLog = {
      id: `log-init-${Date.now()}`,
      productId: newProduct.id,
      productName: newProduct.name,
      variantLabel: newProduct.variants.map(v => `${v.size}/${v.color}`).join(' | '),
      warehouseName: targetWhName,
      quantity: newProduct.variants.reduce((sum, v) => sum + v.stock, 0),
      type: 'IN',
      reason: 'Product SKU Catalog Entry creation',
      date: new Date().toISOString(),
      operator: activeOperator
    };
    setStockLogs(prev => [initialLog, ...prev]);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    setInventoryItems(prev => prev.filter(item => item.productId !== productId));
  };

  const handleUpdateProduct = (productId: string, updatedFields: Partial<Product>) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          ...updatedFields
        };
      }
      return p;
    }));

    const updateNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: 'Product Updated',
      message: `Product details or images of catalog item were updated successfully.`,
      type: 'SYSTEM',
      date: new Date().toISOString(),
      read: false,
      severity: 'low'
    };
    setNotifications(prev => [updateNotif, ...prev]);
  };

  const handleBulkUpload = (parsedProducts: Product[]) => {
    parsedProducts.forEach(p => {
      handleCreateProduct(p);
    });
  };

  const handleAddWarehouse = (newWh: WarehouseType) => {
    setWarehouses(prev => [...prev, newWh]);

    // Automatically cross-register zero inventories for existing product variants
    const newAllocations: InventoryItem[] = [];
    products.forEach(p => {
      p.variants.forEach(v => {
        newAllocations.push({
          id: `inv-wh-init-${Date.now()}-${p.id}-${v.id}`,
          productId: p.id,
          variantId: v.id,
          warehouseId: newWh.id,
          stockQuantity: 0,
          lowStockThreshold: 8
        });
      });
    });
    setInventoryItems(prev => [...prev, ...newAllocations]);
  };

  const handleUpdateWarehouse = (id: string, updatedData: Partial<WarehouseType>) => {
    setWarehouses(prev => prev.map(wh => {
      if (wh.id === id) {
        return {
          ...wh,
          ...updatedData
        };
      }
      return wh;
    }));

    // Post a friendly notification to staff
    const updateNotif: SystemNotification = {
      id: `notif-wh-upd-${Date.now()}`,
      type: 'SYSTEM',
      title: `Warehouse updated: ${updatedData.name || 'Details updated'}`,
      message: `The details for warehouse ${updatedData.name || ''} (${id}) have been adjusted.`,
      date: new Date().toISOString(),
      read: false,
      severity: 'low'
    };
    setNotifications(prev => [updateNotif, ...prev]);
  };

  const handleDeleteWarehouse = (id: string) => {
    // Keep at least one warehouse active
    if (warehouses.length <= 1) {
      alert("At least one warehouse must remain in the ledger database.");
      return;
    }

    setWarehouses(prev => prev.filter(wh => wh.id !== id));
    setInventoryItems(prev => prev.filter(item => item.warehouseId !== id));

    const deleteNotif: SystemNotification = {
      id: `notif-wh-del-${Date.now()}`,
      type: 'SYSTEM',
      title: 'Warehouse Retired',
      message: `A warehouse facility branch coordinates was decommissioned from the active grid.`,
      date: new Date().toISOString(),
      read: false,
      severity: 'medium'
    };
    setNotifications(prev => [deleteNotif, ...prev]);

    if (quickWhId === id) {
      const remaining = warehouses.filter(wh => wh.id !== id);
      if (remaining.length > 0) {
        setQuickWhId(remaining[0].id);
      }
    }
  };

  const handleCreateCategory = (newCat: Category) => {
    setCategories(prev => [...prev, newCat]);
  };

  const handleUpdateCategory = (catId: string, updatedFields: Partial<Category>) => {
    setCategories(prev => prev.map(cat => cat.id === catId ? { ...cat, ...updatedFields } : cat));
  };

  // Barcode / QR Scanning Success Handler
  const handleScanSuccess = (scannedText: string) => {
    // Check if matching any product barcode
    const matchedProd = products.find(p => p.barcode === scannedText || p.sku === scannedText);
    
    if (matchedProd) {
      setScannedFeedback(`Successfully scanned: ${matchedProd.name} (EAN barcode code matched)`);
      setSelectedProductForSimulation(matchedProd);
      setActiveTab('products');
    } else {
      setScannedFeedback(`Scanned Unregistered Serial No: "${scannedText}". Register as SKU!`);
    }

    const newScanLog: ScanLog = {
      id: `scan-${Date.now()}`,
      timestamp: new Date().toISOString(),
      scannedText,
      matchedProductId: matchedProd?.id,
      matchedProductName: matchedProd?.name,
      matchedProductSku: matchedProd?.sku,
      status: matchedProd ? 'MATCHED' : 'UNREGISTERED'
    };
    setScanLogs(prev => [newScanLog, ...prev]);

    setTimeout(() => setScannedFeedback(null), 4000);
  };

  // Helper selector state to pass to active subviews
  const [selectedProductForSimulation, setSelectedProductForSimulation] = useState<Product | null>(null);

  // Quick stock movement adjustment submit inside App level overlay popup
  const handleQuickStockFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProdId || !quickVariantId || !quickWhId || quickQty <= 0) return;

    const modifier = quickType === 'IN' ? quickQty : -quickQty;
    const descText = `Quick Adjust: ${quickType === 'IN' ? 'Fast restock action' : 'Fast hand-out deduction'}`;

    handleAdjustStock(
      quickProdId,
      quickVariantId,
      quickWhId,
      modifier,
      quickType,
      descText
    );

    setQuickStockOpen(false);
    setQuickQty(5);
  };

  // Notification status managers
  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  // View routing switcher
  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            products={products}
            categories={categories}
            warehouses={warehouses}
            inventoryItems={inventoryItems}
            damagedRecords={damagedRecords}
            notifications={notifications}
            setActiveTab={setActiveTab}
            lang={lang}
          />
        );
      case 'products':
        return (
          <ProductsView
            products={products}
            categories={categories}
            warehouses={warehouses}
            inventoryItems={inventoryItems}
            damagedRecords={damagedRecords}
            onAddDamageReport={handleAddDamageReport}
            onUpdateDamageReport={handleUpdateDamageReport}
            onCreateProduct={handleCreateProduct}
            onDeleteProduct={handleDeleteProduct}
            onBulkUpload={handleBulkUpload}
            onUpdateProduct={handleUpdateProduct}
            onAddCategory={handleCreateCategory}
            onUpdateCategory={handleUpdateCategory}
            lang={lang}
          />
        );
      case 'inventory':
        return (
          <WarehousesView
            warehouses={warehouses}
            products={products}
            inventoryItems={inventoryItems}
            onAddWarehouse={handleAddWarehouse}
            onUpdateWarehouse={handleUpdateWarehouse}
            onDeleteWarehouse={handleDeleteWarehouse}
            onAdjustStock={handleAdjustStock}
            onUpdateMapping={handleUpdateMapping}
            lang={lang}
            scanLogs={scanLogs}
            onClearScanLogs={() => setScanLogs([])}
            onSelectProduct={(prodId) => {
              const matched = products.find(p => p.id === prodId);
              if (matched) {
                setSelectedProductForSimulation(matched);
                setActiveTab('products');
              }
            }}
          />
        );
      case 'categories':
        return (
          <CategoriesView
            categories={categories}
            products={products}
            warehouses={warehouses}
            inventoryItems={inventoryItems}
            damagedRecords={damagedRecords}
            onAddDamageReport={handleAddDamageReport}
            onUpdateDamageReport={handleUpdateDamageReport}
            onAddCategory={handleCreateCategory}
            onUpdateCategory={handleUpdateCategory}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            lang={lang}
          />
        );
      case 'notifications':
        return (
          <NotificationsView
            notifications={notifications}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            onClearAll={handleClearAll}
            lang={lang}
          />
        );
      case 'settings':
        return (
          <SettingsView
            warehouses={warehouses}
            activeOperator={activeOperator}
            setActiveOperator={setActiveOperator}
            onAddWarehouse={handleAddWarehouse}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            lang={lang}
          />
        );
      default:
        return <div>Overview active</div>;
    }
  };

  return (
    <div 
      id="root-viewport-container" 
      className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans overflow-hidden antialiased"
    >
      
      {/* 1. TABLET SIDEBAR NAVIGATION (hidden on mobile, flex on tablet md) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        unreadCount={unreadNotificationsCount}
        lowStockCount={depletedStocksCount}
        lang={lang}
        setLang={setLang}
      />

      {/* 2. CHIEF FLOW INTERFACE SHELL AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* UPPER RESPONSIVE TOP-BAR CONTROL HEAD */}
        <header id="responsive-upperhead-navigation-bar" className="h-16 shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger trigger menu for Mobile phones */}
            <HamburgerMenu 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
              unreadCount={unreadNotificationsCount}
              lowStockCount={depletedStocksCount}
              lang={lang}
              setLang={setLang}
            />
            
            {/* Logo on mobiles */}
            <div className="flex md:hidden items-center gap-2 select-none">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black">P</div>
              <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-sm">Purchase</span>
            </div>

            {/* Path indicator on Tablet */}
            <div className="hidden md:flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">Stock App</span>
              <span className="text-slate-300 dark:text-slate-750 text-sm">/</span>
              <span className="text-slate-800 dark:text-slate-200 text-xs uppercase font-extrabold tracking-wider">{activeTab}</span>
            </div>
          </div>

          {/* Right Header: Alerts notification and dark mode toggles */}
          <div className="flex items-center gap-2 select-none">
            {scannedFeedback && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="hidden sm:flex bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 border border-emerald-250 dark:border-emerald-900/50 text-[11px] font-bold py-1.5 px-3 rounded-xl items-center gap-1.5 shadow-xs"
              >
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                {scannedFeedback}
              </motion.div>
            )}

            {/* Night mode toggle button */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              id="top-theme-toggle-action"
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
              style={{ minWidth: '44px', minHeight: '44px' }}
              className="p-2 bg-slate-50/50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 flex text-slate-650 dark:text-slate-350 rounded-xl transition-all cursor-pointer focus:outline-none"
            >
              {isDarkMode ? (
                <Sun className="h-4.5 w-4.5 shrink-0 m-auto text-amber-400" />
              ) : (
                <Moon className="h-4.5 w-4.5 shrink-0 m-auto text-slate-500" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('notifications')}
              id="top-notif-bell-action"
              style={{ minWidth: '44px', minHeight: '44px' }}
              className="p-2 bg-slate-50/50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 flex text-slate-650 dark:text-slate-350 rounded-xl transition-all relative cursor-pointer focus:outline-none"
            >
              <Bell className="h-4.5 w-4.5 shrink-0 m-auto" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold px-1 text-white animate-bounce">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* WORKSPACE VIEWPORT INNER GLASS */}
        <main 
          id="main-viewport-content-glass" 
          className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6"
        >
          {renderView()}
        </main>

      </div>

      {/* 3. MOBILE SYSTEM BOTTOM NAVIGATION BAR (hidden on tablet md, visible on phones) */}
      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        unreadCount={unreadNotificationsCount}
        lowStockCount={depletedStocksCount}
        lang={lang}
        onScanClick={() => setScannerOpen(true)}
      />

      {/* 4. SPEED DIAL FLOATING ACTION WORKBENCH BUTTON (accessible everywhere) */}
      <FAB 
        onAddProduct={() => {
          setActiveTab('products');
          // Wait for render, open registration form directly via simulate
          setTimeout(() => {
            const addBtn = document.getElementById('add-product-toggle-btn');
            if (addBtn) addBtn.click();
          }, 100);
        }}
        onQuickStockUpdate={() => setQuickStockOpen(true)}
        onManageWarehouses={() => setManageWarehousesOpen(true)}
      />

      {/* 5. CAMERA BARCODE / QR SCANNING OVERLAY VIEW (real Lens interface + file uploads) */}
      <CameraModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* 6. RAPID STOCK UPDATE MODAL (Speed dial dialup pathway) */}
      <AnimatePresence>
        {quickStockOpen && (
          <div id="quick-stock-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-150 dark:border-slate-800"
              id="quick-stock-modal-card"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-550">Quick Velocity Stock Adjust</span>
                <button onClick={() => setQuickStockOpen(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"><X className="h-5 w-5" /></button>
              </div>

              <form onSubmit={handleQuickStockFormSubmit} className="space-y-4">
                
                {/* Product chooser */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-350 block mb-1">Target Product</label>
                  <select
                    value={quickProdId}
                    onChange={(e) => {
                      setQuickProdId(e.target.value);
                      const parent = products.find(p => p.id === e.target.value);
                      if (parent && parent.variants[0]) {
                        setQuickVariantId(parent.variants[0].id);
                      }
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </div>

                {/* Variant Selector */}
                {activeProductObj && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-350 block mb-1">Sizing Dimension</label>
                    <select
                      value={quickVariantId}
                      onChange={(e) => setQuickVariantId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    >
                      {activeProductObj.variants.map(v => (
                        <option key={v.id} value={v.id}>{v.size} / {v.color} ({v.sku})</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Warehouse Selector */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-350 block mb-1">Target Warehouse Bay</label>
                  <select
                    value={quickWhId}
                    onChange={(e) => setQuickWhId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    {warehouses.map(wh => (
                      <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                    ))}
                  </select>
                </div>

                {/* Action direction: IN or OUT */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickType('IN')}
                    className={`text-xs font-bold py-2.5 rounded-xl border transition-all cursor-pointer ${
                      quickType === 'IN' 
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs' 
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Stock In (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickType('OUT')}
                    className={`text-xs font-bold py-2.5 rounded-xl border transition-all cursor-pointer ${
                      quickType === 'OUT' 
                        ? 'bg-amber-600 border-amber-500 text-white shadow-xs' 
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Stock Out (-)
                  </button>
                </div>

                {/* Modified quantity input */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">Adjust Quantity *</label>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 justify-between">
                    <button
                      type="button"
                      onClick={() => setQuickQty(prev => Math.max(1, prev - 1))}
                      className="h-8 w-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-500 active:scale-90 font-bold transition-transform flex items-center justify-center text-xs cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">{quickQty} units</span>
                    <button
                      type="button"
                      onClick={() => setQuickQty(prev => prev + 1)}
                      className="h-8 w-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-500 active:scale-90 font-bold transition-transform flex items-center justify-center text-xs cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setQuickStockOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 font-bold cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
                    style={{ minHeight: '38px' }}
                  >
                    Update Ledger
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. MANAGE WAREHOUSES & LOCATIONS MODAL */}
      <ManageWarehousesModal
        isOpen={manageWarehousesOpen}
        onClose={() => setManageWarehousesOpen(false)}
        warehouses={warehouses}
        onAddWarehouse={handleAddWarehouse}
        onUpdateWarehouse={handleUpdateWarehouse}
        onDeleteWarehouse={handleDeleteWarehouse}
        lang={lang}
      />

    </div>
  );
}
