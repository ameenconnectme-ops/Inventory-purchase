/**
 * Types and Interfaces for Inventory & Purchase Tracker
 */

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number; // calculated overall or per variant
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  images: string[];
  price: number;
  costPrice: number; // to calculate purchase value & profits
  description: string;
  brand: string;
  barcode: string;
  variants: ProductVariant[];
  categoryId: string;
  subcategory: string;
  rating: number;
  tags: string[];
  featured: boolean;
}

export interface Category {
  id: string;
  name: string;
  subcategories: string[];
  image: string;
  featured: boolean;
  description: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  code: string;
}

export interface InventoryItem {
  id: string; // unique combo of product + variant + warehouse
  productId: string;
  variantId: string;
  warehouseId: string;
  stockQuantity: number;
  lowStockThreshold: number;
  expiryDate?: string; // Expiry tracking support
  shelf?: string; // e.g. "Shelf B2"
  rack?: string;  // e.g. "Rack 5"
}

export interface StockHistoryLog {
  id: string;
  productId: string;
  productName: string;
  variantLabel: string;
  warehouseName: string;
  quantity: number; // positive for in, negative for out
  type: 'IN' | 'OUT' | 'DAMAGED';
  reason: string;
  date: string;
  operator: string;
}

export interface DamagedStockRecord {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  damageReason: string;
  status: 'REPORTED' | 'WRITTEN_OFF';
  reportedDate: string;
}

export interface SystemNotification {
  id: string;
  type: 'LOW_STOCK' | 'EXPIRY' | 'DAMAGED' | 'SYSTEM' | 'PURCHASE';
  title: string;
  message: string;
  date: string;
  read: boolean;
  severity: 'low' | 'medium' | 'high';
}

export interface ScanLog {
  id: string;
  timestamp: string;
  scannedText: string;
  matchedProductId?: string;
  matchedProductName?: string;
  matchedProductSku?: string;
  status: 'MATCHED' | 'UNREGISTERED';
}
