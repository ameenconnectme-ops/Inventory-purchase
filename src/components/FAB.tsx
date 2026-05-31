import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Barcode, ClipboardList, RefreshCw, Box, X, Warehouse } from 'lucide-react';

interface FABProps {
  onAddProduct: () => void;
  onScanBarcode?: () => void;
  onQuickStockUpdate: () => void;
  onManageWarehouses?: () => void;
}

export default function FAB({ onAddProduct, onScanBarcode, onQuickStockUpdate, onManageWarehouses }: FABProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const handleAction = (callback: () => void) => {
    callback();
    setIsOpen(false);
  };

  const actionItems = [
    {
      id: 'manage-wh',
      label: 'Manage Warehouses',
      icon: Warehouse,
      color: 'bg-teal-600 hover:bg-teal-700',
      action: onManageWarehouses || (() => {})
    },
    {
      id: 'quick-stock',
      label: 'Update Stock',
      icon: RefreshCw,
      color: 'bg-emerald-500 hover:bg-emerald-600',
      action: onQuickStockUpdate
    },
    {
      id: 'add-prod',
      label: 'Add Product',
      icon: Box,
      color: 'bg-emerald-600 hover:bg-emerald-700',
      action: onAddProduct
    }
  ];

  return (
    <div 
      id="global-floating-action-container" 
      className="fixed z-40 right-6 bottom-20 md:bottom-6 flex flex-col items-end select-none"
    >
      {/* Expanded Menu Actions */}
      <AnimatePresence>
        {isOpen && (
          <div className="flex flex-col items-end gap-3 mb-4">
            {actionItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.8 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
                  className="flex items-center gap-3 group"
                >
                  {/* Action Label */}
                  <span className="bg-slate-900 dark:bg-slate-950 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-sm border border-slate-800 pointer-events-none">
                    {item.label}
                  </span>

                  {/* Circular Button */}
                  <button
                    onClick={() => handleAction(item.action)}
                    id={`fab-sub-${item.id}`}
                    style={{ minWidth: '48px', minHeight: '48px' }} // 48px standard touch sizing
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-white cursor-pointer shadow-md transition-all active:scale-90 outline-none ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Main Trigger FAB */}
      <button
        onClick={toggleOpen}
        id="fab-trigger-btn"
        style={{ minWidth: '56px', minHeight: '56px' }} // Generous size to satisfy "larger, spacing, tiny clickable areas" constraint
        className={`flex h-14 w-14 items-center justify-center rounded-full text-white cursor-pointer shadow-lg transition-transform active:scale-95 duration-150 outline-none ${
          isOpen 
            ? 'bg-slate-800 dark:bg-slate-900 rotate-90 ring-4 ring-slate-100 dark:ring-slate-800' 
            : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-250 shadow-md ring-4 ring-emerald-50 dark:ring-emerald-950/40'
        }`}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="h-6 w-6 text-white" />
            </motion.div>
          ) : (
            <motion.div
              key="plus-icon"
              initial={{ rotate: 45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -45, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center"
            >
              <Plus className="h-6 w-6 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* Backdrop overlay only when speed dial open to allow closing upon touching empty grounds */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 -z-10 bg-transparent cursor-pointer"
        />
      )}
    </div>
  );
}
