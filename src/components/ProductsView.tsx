import React from 'react';
import { Product, Category, InventoryItem, Warehouse, DamagedStockRecord } from '../types';
import { Language } from '../translations';
import CategoriesView from './CategoriesView';

interface ProductsViewProps {
  products: Product[];
  categories: Category[];
  warehouses: Warehouse[];
  inventoryItems?: InventoryItem[];
  damagedRecords?: DamagedStockRecord[];
  onAddDamageReport?: (report: Omit<DamagedStockRecord, 'id' | 'reportedDate'>) => void;
  onUpdateDamageReport?: (id: string, updatedFields: Partial<DamagedStockRecord>) => void;
  onCreateProduct: (newProduct: Product, initialWarehouseId?: string) => void;
  onDeleteProduct: (productId: string) => void;
  onBulkUpload: (parsedProducts: Product[]) => void;
  onUpdateProduct?: (productId: string, updatedFields: Partial<Product>) => void;
  onAddCategory?: (category: Category) => void;
  onUpdateCategory?: (categoryId: string, updatedFields: Partial<Category>) => void;
  lang?: Language;
}

export default function ProductsView({
  products,
  categories,
  warehouses,
  inventoryItems,
  damagedRecords = [],
  onAddDamageReport,
  onUpdateDamageReport,
  onCreateProduct,
  onUpdateProduct,
  onAddCategory,
  onUpdateCategory,
  lang = 'en'
}: ProductsViewProps) {
  return (
    <div id="products-view-parent" className="space-y-6">
      <CategoriesView
        categories={categories}
        products={products}
        warehouses={warehouses}
        inventoryItems={inventoryItems || []}
        damagedRecords={damagedRecords}
        onAddDamageReport={onAddDamageReport}
        onUpdateDamageReport={onUpdateDamageReport}
        onAddCategory={onAddCategory}
        onUpdateCategory={onUpdateCategory}
        onCreateProduct={onCreateProduct}
        onUpdateProduct={onUpdateProduct}
        lang={lang}
      />
    </div>
  );
}
