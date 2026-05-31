import { motion } from 'motion/react';
import { 
  DollarSign, 
  Layers, 
  AlertTriangle, 
  ShieldAlert, 
  ArrowUpRight, 
  Clock, 
  MapPin, 
  Package
} from 'lucide-react';
import { Product, Category, Warehouse, InventoryItem, DamagedStockRecord, SystemNotification } from '../types';
import { Language, getTranslation } from '../translations';

interface DashboardViewProps {
  products: Product[];
  categories: Category[];
  warehouses: Warehouse[];
  inventoryItems: InventoryItem[];
  damagedRecords: DamagedStockRecord[];
  notifications: SystemNotification[];
  setActiveTab: (tab: string) => void;
  lang?: Language;
}

export default function DashboardView({
  products,
  categories,
  warehouses,
  inventoryItems,
  damagedRecords,
  notifications,
  setActiveTab,
  lang = 'en'
}: DashboardViewProps) {
  
  // Total stats calculations
  const totalProductsCount = products.length;
  const totalStockQuantity = inventoryItems.reduce((acc, item) => acc + item.stockQuantity, 0);
  
  // Simple cost & retail values calculation
  const totalAssetCostPrice = inventoryItems.reduce((acc, item) => {
    const parentProd = products.find(p => p.id === item.productId);
    if (parentProd) {
      return acc + (item.stockQuantity * parentProd.costPrice);
    }
    return acc;
  }, 0);

  const totalAssetRetailPrice = inventoryItems.reduce((acc, item) => {
    const parentProd = products.find(p => p.id === item.productId);
    if (parentProd) {
      return acc + (item.stockQuantity * parentProd.price);
    }
    return acc;
  }, 0);

  // Filter low stock items
  const lowStockItems = inventoryItems.filter(item => item.stockQuantity <= item.lowStockThreshold);
  const activeAlertsCount = lowStockItems.length;

  // Damaged goods loss calculation
  const reportedDamages = damagedRecords.filter(r => r.status === 'REPORTED');
  const damagedCostPool = damagedRecords.reduce((acc, r) => {
    const parentProd = products.find(p => p.id === r.productId);
    const unitCost = parentProd ? parentProd.costPrice : 0;
    return acc + (r.quantity * unitCost);
  }, 0);

  // Filter top unread notifications to display
  const topNotifications = notifications.slice(0, 3);

  return (
    <div id="dashboard-view-wrapper" className="space-y-6 pb-4">
      {/* Welcome header in simple words */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans text-slate-900 dark:text-slate-100 tracking-tight">{getTranslation(lang, 'stock_overview')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">View current stock levels, low-stock notifications, and damaged goods tracker.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-550 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg w-fit">
          <Clock className="h-4 w-4 text-slate-400" />
          <span>Last updated: Today</span>
        </div>
      </div>

      {/* Simplified KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Value of stock */}
        <div id="kpi-val" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider">{getTranslation(lang, 'total_value')}</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 flex items-center justify-center font-bold font-sans text-sm">
              ₹
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-none">
              ₹{totalAssetRetailPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-[10px] bg-emerald-150 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded flex items-center">
                <ArrowUpRight className="h-3 w-3" /> Profit margin: {totalAssetRetailPrice > 0 ? Math.round(((totalAssetRetailPrice - totalAssetCostPrice) / totalAssetRetailPrice) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Number of items in stock */}
        <div id="kpi-sku" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider">{getTranslation(lang, 'total_products')}</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-605 dark:text-emerald-450 flex items-center justify-center">
              <Package className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-none">
              {totalStockQuantity.toLocaleString()} <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">items</span>
            </h3>
            <p className="text-[11px] text-slate-455 dark:text-slate-505 mt-2 truncate">
              Across {totalProductsCount} different products
            </p>
          </div>
        </div>

        {/* KPI 3: Low stock alerts */}
        <div 
          id="kpi-alerts" 
          onClick={() => setActiveTab('inventory')}
          className="cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:bg-amber-50/25 dark:hover:bg-amber-955/10 hover:border-amber-250 dark:hover:border-amber-900 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider">{getTranslation(lang, 'low_stock_warn')}</span>
            <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${activeAlertsCount > 0 ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-450 animate-pulse' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}>
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className={`text-xl md:text-2xl font-extrabold leading-none ${activeAlertsCount > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'}`}>
              {activeAlertsCount}
            </h3>
            <p className="text-[11px] text-slate-455 dark:text-slate-500 mt-2 flex items-center gap-1">
              <span>Items need restock / റീസ്റ്റോക്ക് ചെയ്യുക</span>
              <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </p>
          </div>
        </div>

        {/* KPI 4: Damaged stock recording value */}
        <div 
          id="kpi-damage" 
          onClick={() => setActiveTab('inventory')}
          className="cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:bg-rose-50/25 dark:hover:bg-rose-955/10 hover:border-rose-250 dark:hover:border-rose-900 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider">{getTranslation(lang, 'damaged_count')}</span>
            <div className="h-8 w-8 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 flex items-center justify-center">
              <ShieldAlert className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-none">
              ₹{damagedCostPool.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <p className="text-[11px] text-slate-455 dark:text-slate-500 mt-2">
              {reportedDamages.length} reports filed
            </p>
          </div>
        </div>

      </div>

      {/* Main Two Columns Dashboard Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Simplified low stock list (REPLACES analytics charts) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Items Low in Stock</h3>
            </div>
            <span className="text-xs bg-amber-50 dark:bg-amber-950/30 font-semibold text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded">Action Needed</span>
          </div>

          <div className="overflow-x-auto">
            {lowStockItems.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                All stock levels are normal. No items are low in stock.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-405 dark:text-slate-550 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-2">Product</th>
                    <th className="pb-2">Size / Color</th>
                    <th className="pb-2">Location</th>
                    <th className="pb-2 text-right">In Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/60 dark:divide-slate-800">
                  {lowStockItems.slice(0, 5).map((item) => {
                    const product = products.find(p => p.id === item.productId);
                    const variant = product?.variants.find(v => v.id === item.variantId);
                    const warehouse = warehouses.find(w => w.id === item.warehouseId);
                    return (
                      <tr key={item.id} className="text-slate-750 dark:text-slate-300">
                        <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">{product?.name || 'Unknown'}</td>
                        <td className="py-2.5 font-mono">{variant?.size} / {variant?.color}</td>
                        <td className="py-2.5 text-slate-500 dark:text-slate-400">{warehouse?.name || 'Main'}</td>
                        <td className="py-2.5 text-right font-bold text-rose-600 dark:text-rose-400">{item.stockQuantity} units</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          {lowStockItems.length > 5 && (
            <div className="text-right pt-2 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => setActiveTab('inventory')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                View all {lowStockItems.length} low stock items
              </button>
            </div>
          )}
        </div>

        {/* Sidebar helper column: Alert notifications feed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Recent Alerts</h3>
              <button 
                onClick={() => setActiveTab('notifications')}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 font-semibold cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {topNotifications.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-450 dark:text-slate-500">
                  No alerts to display.
                </div>
              ) : (
                topNotifications.map((n) => (
                  <div 
                    key={n.id}
                    className={`p-3.5 rounded-xl border flex gap-3 transition-colors ${
                      n.read ? 'bg-slate-50/60 dark:bg-slate-850/20 border-slate-150 dark:border-slate-800' : 'bg-blue-50/30 dark:bg-blue-950/10 border-blue-100 dark:border-blue-900'
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      n.type === 'LOW_STOCK' ? 'bg-amber-100 dark:bg-amber-955 text-amber-800 dark:text-amber-400' :
                      n.type === 'EXPIRY' ? 'bg-rose-100 dark:bg-rose-955 text-rose-800 dark:text-rose-450' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold truncate ${n.read ? 'text-slate-750' : 'text-slate-900 dark:text-slate-100 font-bold'}`}>
                        {n.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">{n.message}</p>
                      <span className="text-[9px] font-mono text-slate-440 mt-1 block">
                        {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850/40 border border-slate-150 dark:border-slate-800 rounded-xl p-3.5 mt-4 text-center">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Adjust Stock</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 mb-2.5">Quickly add or remove inventory units manually</p>
            <button
              onClick={() => setActiveTab('inventory')}
              style={{ minHeight: '44px' }}
              className="w-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 py-2 px-3 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer outline-none"
            >
              <Package className="h-4 w-4 text-slate-400" /> Adjust Stock Logs
            </button>
          </div>
        </div>

      </div>

      {/* Near Expiration Tracker and Alerts panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-orange-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Expiration Dates Tracker</h3>
          </div>
          <span className="text-[10px] text-amber-700 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded font-mono font-bold uppercase">Expiring soon</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inventoryItems.filter(i => i.expiryDate).map((item) => {
            const product = products.find(p => p.id === item.productId);
            const variant = product?.variants.find(v => v.id === item.variantId);
            const warehouse = warehouses.find(w => w.id === item.warehouseId);
            
            // Check expiry days count
            const expDate = new Date(item.expiryDate!);
            const diffTime = expDate.getTime() - new Date('2026-05-27').getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            return (
              <div 
                key={item.id}
                className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-850/10 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750 rounded-xl transition-all"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{product?.name}</span>
                    <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium px-1.5 py-0.2 rounded shrink-0">{variant?.color || 'Std'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-550 dark:text-slate-450 font-mono">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    <span>{warehouse?.name || 'Main'}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono shadow-xs ${
                    diffDays <= 20 
                      ? 'bg-rose-100 dark:bg-rose-950 text-rose-850 dark:text-rose-450 animate-pulse' 
                      : 'bg-blue-100 dark:bg-blue-955 text-blue-805 dark:text-blue-400'
                  }`}>
                    {diffDays <= 20 ? `Expires in ${diffDays} Days` : `Valid, ${diffDays} Days`}
                  </span>
                  <p className="text-[9px] text-slate-455 mt-1 font-mono">{item.expiryDate}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
