import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, 
  Tag, 
  Star, 
  Sparkles,
  BarChart4,
  Plus,
  X,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Package,
  Boxes,
  Pencil,
  Settings,
  Trash2,
  Save,
  Check,
  Search,
  AlertTriangle
} from 'lucide-react';
import { Category, Product, InventoryItem, Warehouse, DamagedStockRecord } from '../types';
import { Language } from '../translations';

interface CategoriesViewProps {
  categories: Category[];
  products: Product[];
  warehouses?: Warehouse[];
  inventoryItems: InventoryItem[];
  damagedRecords?: DamagedStockRecord[];
  onAddDamageReport?: (report: Omit<DamagedStockRecord, 'id' | 'reportedDate'>) => void;
  onUpdateDamageReport?: (id: string, updatedFields: Partial<DamagedStockRecord>) => void;
  onAddCategory?: (category: Category) => void;
  onUpdateCategory?: (categoryId: string, updatedFields: Partial<Category>) => void;
  onCreateProduct?: (product: Product, initialWarehouseId?: string) => void;
  onUpdateProduct?: (productId: string, updatedFields: Partial<Product>) => void;
  lang?: Language;
}

export default function CategoriesView({
  categories,
  products,
  warehouses = [],
  inventoryItems,
  damagedRecords = [],
  onAddDamageReport,
  onUpdateDamageReport,
  onAddCategory,
  onUpdateCategory,
  onCreateProduct,
  onUpdateProduct,
  lang = 'en'
}: CategoriesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDamagedViewOpen, setIsDamagedViewOpen] = useState(false);
  const [damagedSearchQuery, setDamagedSearchQuery] = useState('');
  const [damagedWarehouseFilter, setDamagedWarehouseFilter] = useState('ALL');

  useEffect(() => {
    setSelectedSubcategory(null);
  }, [selectedCategory?.id]);
  
  // State for Add Category Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatSubs, setNewCatSubs] = useState('');
  const [newCatImg, setNewCatImg] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for Edit Category Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatSubs, setEditCatSubs] = useState('');
  const [editCatImg, setEditCatImg] = useState('');
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editDragOver, setEditDragOver] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUploadForEdit = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setEditCatImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setEditCatName(cat.name);
    setEditCatDesc(cat.description || '');
    setEditCatSubs(cat.subcategories.join(', '));
    setEditCatImg(cat.image || '');
    setEditIsFeatured(cat.featured || false);
    setIsEditOpen(true);
  };

  const handleSaveEditCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editCatName.trim()) return;

    const subsArray = editCatSubs
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const updated: Partial<Category> = {
      name: editCatName.trim(),
      description: editCatDesc.trim(),
      subcategories: subsArray.length > 0 ? subsArray : ['General'],
      image: editCatImg.trim(),
      featured: editIsFeatured
    };

    onUpdateCategory?.(editingCategory.id, updated);

    if (selectedCategory && selectedCategory.id === editingCategory.id) {
      setSelectedCategory({
        ...selectedCategory,
        ...updated
      } as Category);
    }

    setEditingCategory(null);
    setEditCatName('');
    setEditCatDesc('');
    setEditCatSubs('');
    setEditCatImg('');
    setEditIsFeatured(false);
    setIsEditOpen(false);
  };

  // State for Add Product Drawer / Modal inside Categories
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [addProductCategory, setAddProductCategory] = useState<Category | null>(null);
  
  // New Product fields form state
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCostPrice, setProdCostPrice] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodSubcategory, setProdSubcategory] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodBarcode, setProdBarcode] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodSize, setProdSize] = useState('Standard');
  const [prodColor, setProdColor] = useState('General');
  const [prodInitialStock, setProdInitialStock] = useState('0');
  const [prodWarehouseId, setProdWarehouseId] = useState('wh-main');

  // State for Edit Product Modal/Drawer
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editProdName, setEditProdName] = useState('');
  const [editProdSku, setEditProdSku] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editProdCostPrice, setEditProdCostPrice] = useState('');
  const [editProdBrand, setEditProdBrand] = useState('');
  const [editProdSubcategory, setEditProdSubcategory] = useState('');
  const [editProdDescription, setEditProdDescription] = useState('');
  const [editProdBarcode, setEditProdBarcode] = useState('');
  const [editProdImage, setEditProdImage] = useState('');
  const [editProdSize, setEditProdSize] = useState('Standard');
  const [editProdColor, setEditProdColor] = useState('General');

  // State for reporting damaged goods on a product
  const [isDamageModalOpen, setIsDamageModalOpen] = useState(false);
  const [damageProduct, setDamageProduct] = useState<Product | null>(null);
  const [damageVariantId, setDamageVariantId] = useState('');
  const [damageWarehouseId, setDamageWarehouseId] = useState('wh-main');
  const [damageQty, setDamageQty] = useState(1);
  const [damageReason, setDamageReason] = useState('');
  const [editingDamageId, setEditingDamageId] = useState<string | null>(null);

  // State for Managing Subcategories Modal inside Categories Detail view
  const [isManageSubsOpen, setIsManageSubsOpen] = useState(false);
  const [newSubInput, setNewSubInput] = useState('');
  const [editingSubName, setEditingSubName] = useState<string | null>(null);
  const [editingSubValue, setEditingSubValue] = useState('');

  const addSubcategoryAction = (name: string) => {
    if (!selectedCategory || !name.trim()) return;
    const nameToUse = name.trim();
    if (selectedCategory.subcategories.includes(nameToUse)) {
      alert("Subcategory already exists!");
      return;
    }
    const updatedSubs = [...selectedCategory.subcategories, nameToUse];

    const updatedCategory = { ...selectedCategory, subcategories: updatedSubs };
    onUpdateCategory?.(selectedCategory.id, { subcategories: updatedSubs });
    setSelectedCategory(updatedCategory);
    setNewSubInput('');
  };

  const renameSubcategoryAction = (oldName: string, newName: string) => {
    if (!selectedCategory || !newName.trim()) return;
    const nameToUse = newName.trim();
    if (oldName === nameToUse) {
      setEditingSubName(null);
      return;
    }
    if (selectedCategory.subcategories.includes(nameToUse)) {
      alert("Subcategory already exists!");
      return;
    }
    const updatedSubs = selectedCategory.subcategories.map(s => s === oldName ? nameToUse : s);
    
    // 1. Update the Category
    const updatedCategory = { ...selectedCategory, subcategories: updatedSubs };
    onUpdateCategory?.(selectedCategory.id, { subcategories: updatedSubs });
    setSelectedCategory(updatedCategory);

    // 2. Update any products in this category that were mapped to oldName
    const affectedProducts = products.filter(p => p.categoryId === selectedCategory.id && p.subcategory === oldName);
    affectedProducts.forEach(p => {
      onUpdateProduct?.(p.id, { subcategory: nameToUse });
    });

    setEditingSubName(null);
  };

  const deleteSubcategoryAction = (name: string) => {
    if (!selectedCategory) return;
    // Confirm deletion
    const productCount = products.filter(p => p.categoryId === selectedCategory.id && p.subcategory === name).length;
    const confirmMsg = productCount > 0 
      ? `There are ${productCount} products in "${name}". Are you sure you want to delete this subcategory? Those products will have their subcategory reset to "General".`
      : `Are you sure you want to delete the subcategory "${name}"?`;
      
    if (!confirm(confirmMsg)) return;

    const updatedSubs = selectedCategory.subcategories.filter(s => s !== name);
    const updatedCategory = { ...selectedCategory, subcategories: updatedSubs.length > 0 ? updatedSubs : ['General'] };
    onUpdateCategory?.(selectedCategory.id, { subcategories: updatedCategory.subcategories });
    setSelectedCategory(updatedCategory);

    // Update products to 'General' subcategory
    const affectedProducts = products.filter(p => p.categoryId === selectedCategory.id && p.subcategory === name);
    affectedProducts.forEach(p => {
      onUpdateProduct?.(p.id, { subcategory: 'General' });
    });
    
    if (selectedSubcategory === name) {
      setSelectedSubcategory(null);
    }
  };

  const handleDamageFilingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!damageProduct) return;

    const variantObj = damageProduct.variants.find(v => v.id === damageVariantId);
    if (!variantObj) {
      alert(lang === 'ml' ? "തെറ്റായ വേരിയൻ്റ് തെരഞ്ഞെടുത്തു." : "Invalid variant selected.");
      return;
    }

    const whIdToUse = damageWarehouseId || 'wh-main';
    const whObj = warehouses.find(wh => wh.id === whIdToUse);
    const whName = whObj ? whObj.name : 'Central Metro Warehouse';

    if (editingDamageId) {
      if (onUpdateDamageReport) {
        onUpdateDamageReport(editingDamageId, {
          variantId: damageVariantId,
          variantLabel: `${variantObj.size} / ${variantObj.color}`,
          warehouseId: whIdToUse,
          warehouseName: whName,
          quantity: damageQty,
          damageReason: damageReason || (lang === 'ml' ? 'കേടുപാട് തിരുത്തി' : 'Updated damage details')
        });
      }
    } else {
      if (onAddDamageReport) {
        onAddDamageReport({
          productId: damageProduct.id,
          variantId: damageVariantId,
          productName: damageProduct.name,
          variantLabel: `${variantObj.size} / ${variantObj.color}`,
          warehouseId: whIdToUse,
          warehouseName: whName,
          quantity: damageQty,
          damageReason: damageReason || (lang === 'ml' ? 'ഉൽപ്പന്ന ലിസ്റ്റിൽ നിന്നുള്ള നാശനഷ്ടം' : 'Damaged product written off from Products list'),
          status: 'WRITTEN_OFF'
        });
      }
    }

    setIsDamageModalOpen(false);
    setDamageProduct(null);
    setDamageVariantId('');
    setDamageQty(1);
    setDamageReason('');
    setEditingDamageId(null);
  };

  const handlePhotoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setNewCatImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const subsArray = newCatSubs
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const defaultImg = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';

    onAddCategory?.({
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      description: newCatDesc.trim() || 'Custom product category',
      subcategories: subsArray.length > 0 ? subsArray : ['General'],
      image: newCatImg.trim() || defaultImg,
      featured: isFeatured
    });

    setNewCatName('');
    setNewCatDesc('');
    setNewCatSubs('');
    setNewCatImg('');
    setIsFeatured(false);
    setIsAddOpen(false);
  };

  const autogenerateSkuAndBarcode = () => {
    if (!prodName) return;
    const prefix = prodName.slice(0, 3).toUpperCase();
    const randSku = `${prefix}-${Math.floor(Math.random() * 900 + 100)}`;
    setProdSku(randSku);
    const randBarcode = Math.floor(Math.random() * 900000000000 + 100000000000).toString();
    setProdBarcode(randBarcode);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addProductCategory || !prodName || !prodSku) {
      alert("Product Name and SKU are required!");
      return;
    }

    const barcodeVal = prodBarcode.trim() || Math.floor(Math.random() * 900000000000 + 100000000000).toString();
    const finalImage = prodImage.trim() || 'https://images.unsplash.com/photo-1542496658-e33a600d50f6?w=500';

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: prodName.trim(),
      sku: prodSku.trim().toUpperCase(),
      images: [finalImage],
      price: Number(prodPrice) || 0,
      costPrice: Number(prodCostPrice) || Number(prodPrice) * 0.6 || 0,
      brand: prodBrand.trim() || 'Generic',
      description: prodDescription.trim() || 'No description',
      barcode: barcodeVal,
      categoryId: addProductCategory.id,
      subcategory: prodSubcategory || addProductCategory.subcategories[0] || 'General',
      rating: 5.0,
      tags: ['new'],
      featured: false,
      variants: [
        {
          id: `v-${Date.now()}`,
          size: prodSize.trim() || 'Standard',
          color: prodColor.trim() || 'General',
          sku: `${prodSku.trim().toUpperCase()}-${(prodSize.trim() || 'Standard').toUpperCase()}-${(prodColor.trim() || 'General').toUpperCase()}`,
          stock: Number(prodInitialStock) || 0
        }
      ]
    };

    if (onCreateProduct) {
      onCreateProduct(newProduct, prodWarehouseId || 'wh-main');
    }

    // Reset fields
    setProdName('');
    setProdSku('');
    setProdPrice('');
    setProdCostPrice('');
    setProdBrand('');
    setProdSubcategory('');
    setProdDescription('');
    setProdBarcode('');
    setProdImage('');
    setProdSize('Standard');
    setProdColor('General');
    setProdInitialStock('0');
    setProdWarehouseId('wh-main');
    setIsAddProductOpen(false);

    // Refresh selected drawer products reference
    if (selectedCategory && selectedCategory.id === addProductCategory.id) {
      setSelectedCategory({ ...selectedCategory });
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProduct(p);
    setEditProdName(p.name);
    setEditProdSku(p.sku);
    setEditProdPrice(p.price.toString());
    setEditProdCostPrice(p.costPrice ? p.costPrice.toString() : '');
    setEditProdBrand(p.brand || '');
    setEditProdSubcategory(p.subcategory || '');
    setEditProdDescription(p.description || '');
    setEditProdBarcode(p.barcode || '');
    setEditProdImage(p.images[0] || '');
    if (p.variants && p.variants.length > 0) {
      setEditProdSize(p.variants[0].size || 'Standard');
      setEditProdColor(p.variants[0].color || 'General');
    } else {
      setEditProdSize('Standard');
      setEditProdColor('General');
    }
    setIsEditProductOpen(true);
  };

  const autogenerateEditSkuAndBarcode = () => {
    if (!editProdName) return;
    const prefix = editProdName.slice(0, 3).toUpperCase();
    const randSku = `${prefix}-${Math.floor(Math.random() * 900 + 100)}`;
    setEditProdSku(randSku);
    const randBarcode = Math.floor(Math.random() * 900000000000 + 100000000000).toString();
    setEditProdBarcode(randBarcode);
  };

  const handleSaveEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editProdName || !editProdSku) {
      alert("Product Name and SKU are required!");
      return;
    }

    const firstVariant = editingProduct.variants?.[0] || { id: `v-${Date.now()}`, stock: 0 };
    const updatedVariants = [
      {
        ...firstVariant,
        size: editProdSize.trim() || 'Standard',
        color: editProdColor.trim() || 'General',
        sku: `${editProdSku.trim().toUpperCase()}-${(editProdSize.trim() || 'Standard').toUpperCase()}-${(editProdColor.trim() || 'General').toUpperCase()}`,
      },
      ...(editingProduct.variants?.slice(1) || [])
    ];

    const updatedFields: Partial<Product> = {
      name: editProdName.trim(),
      sku: editProdSku.trim().toUpperCase(),
      price: Number(editProdPrice) || 0,
      costPrice: Number(editProdCostPrice) || Number(editProdPrice) * 0.6 || 0,
      brand: editProdBrand.trim() || 'Generic',
      subcategory: editProdSubcategory || 'General',
      description: editProdDescription.trim() || 'No description',
      barcode: editProdBarcode.trim(),
      images: [editProdImage.trim() || 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500'],
      variants: updatedVariants
    };

    onUpdateProduct?.(editingProduct.id, updatedFields);

    // Reset
    setEditingProduct(null);
    setEditProdName('');
    setEditProdSku('');
    setEditProdPrice('');
    setEditProdCostPrice('');
    setEditProdBrand('');
    setEditProdSubcategory('');
    setEditProdDescription('');
    setEditProdBarcode('');
    setEditProdImage('');
    setEditProdSize('Standard');
    setEditProdColor('General');
    setIsEditProductOpen(false);

    // Refresh selected drawer products reference
    if (selectedCategory) {
      setSelectedCategory({ ...selectedCategory });
    }
  };
  
  return (
    <div id="categories-view-shell" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Categories & Products</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">View broad collections, search items, and manage products inside each category.</p>
        </div>
        <div className="flex flex-col xl:flex-row sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          {/* Universal Search Button */}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(true);
              setSearchQuery('');
            }}
            style={{ minHeight: '44px' }}
            className="flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 shadow-2xs cursor-pointer active:scale-98"
          >
            <Search className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'ml' ? 'തിരയുക (സാധനങ്ങൾ & വിഭാഗങ്ങൾ)' : 'Search Products & Categories'}</span>
          </button>

          {/* Separate Box Button for Adding Damaged Products */}
          <button
            type="button"
            onClick={() => {
              setDamageProduct(null);
              setDamageVariantId('');
              setDamageQty(1);
              setDamageReason('');
              setDamageWarehouseId(warehouses[0]?.id || 'wh-main');
              setIsDamageModalOpen(true);
            }}
            style={{ minHeight: '44px' }}
            className="flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/15 dark:hover:bg-rose-955/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 shadow-2xs cursor-pointer active:scale-98 shrink-0"
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            <span>{lang === 'ml' ? 'കേടുപാടുകൾ റിപ്പോർട്ട് ചെയ്യുക' : 'Report Damaged Product'}</span>
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            style={{ minHeight: '44px' }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer outline-none active:scale-95 duration-100 shrink-0"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        </div>
      </div>

      {/* Categories Catalog Grid */}
      <div className="space-y-3">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-emerald-600" /> 
          Collection Categories ({categories.length})
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map(fc => {
            const productCount = products.filter(p => p.categoryId === fc.id).length;
            
            return (
              <div 
                key={fc.id}
                onClick={() => setSelectedCategory(fc)}
                className="relative h-44 rounded-2xl overflow-hidden group shadow-xs hover:shadow-md transition-all border border-slate-200 dark:border-slate-800 cursor-pointer animate-fade-in"
              >
                {/* Background image */}
                <img
                  src={fc.image}
                  alt={fc.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 duration-300 transition-transform"
                />
                {/* Gradient shader */}
                <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-900/60 to-transparent" />

                {/* Edit Category Pencil button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditCategory(fc);
                  }}
                  title="Edit Category"
                  style={{ minWidth: '36px', minHeight: '36px' }}
                  className="absolute top-3 left-3 bg-black/40 sm:bg-white/20 hover:bg-black/60 sm:hover:bg-white/40 active:scale-95 duration-100 backdrop-blur-md text-white border border-white/10 p-1.5 rounded-xl flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer z-10"
                >
                  <Pencil className="h-4 w-4" />
                </button>

                {/* Star Badge */}
                {fc.featured && (
                  <span className="absolute top-3 right-3 bg-white/20 backdrop-blur-md text-amber-300 border border-white/10 p-1.5 rounded-xl flex items-center justify-center">
                    <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  </span>
                )}

                {/* Content */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-col justify-end">
                  <span className="text-[9px] bg-emerald-600 text-white font-bold tracking-wider px-1.5 py-0.5 rounded font-mono uppercase w-fit mb-1.5">
                    {productCount} Products
                  </span>
                  <h3 className="text-sm font-bold text-white tracking-tight">{fc.name}</h3>
                  <p className="text-[10.5px] text-slate-300 leading-tight truncate mt-1 font-normal select-none">
                    {fc.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Products Modal Drawer */}
      <AnimatePresence>
        {selectedCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => setSelectedCategory(null)} />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-xl h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col z-10 border-l border-slate-200 dark:border-slate-800"
            >
              {/* Category Header Image Cover */}
              <div className="relative h-56 w-full shrink-0">
                <img 
                  src={selectedCategory.image} 
                  alt={selectedCategory.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-900/40 to-transparent" />
                
                {/* Controls in top right */}
                <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                  <button 
                    onClick={() => {
                      if (selectedCategory) startEditCategory(selectedCategory);
                    }}
                    title="Edit Category Details"
                    className="h-9 w-9 bg-black/40 hover:bg-black/60 active:scale-95 duration-100 backdrop-blur-md rounded-full text-white flex items-center justify-center cursor-pointer transition-colors outline-none"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className="h-9 w-9 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white flex items-center justify-center cursor-pointer transition-colors outline-none"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[10px] bg-emerald-600 text-white font-bold tracking-widest px-2 py-0.5 rounded-lg uppercase">
                    {products.filter(p => p.categoryId === selectedCategory.id).length} Active Products
                  </span>
                  <h3 className="text-xl font-extrabold tracking-tight mt-1">{selectedCategory.name}</h3>
                  <p className="text-xs text-slate-305 line-clamp-2 mt-1">
                    {selectedCategory.description}
                  </p>
                </div>
              </div>

              {/* Subcategories bar inside panel */}
              <div id="category-subcategories-bar" className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-150 dark:border-slate-800 flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mr-1.5">Subcategories:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedSubcategory(null)}
                    style={{ minHeight: '38px', minWidth: '44px' }}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer border transition-all duration-155 active:scale-100 ${
                      selectedSubcategory === null
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    All
                  </button>
                  {selectedCategory.subcategories.map(sub => {
                    const isSelected = selectedSubcategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSelectedSubcategory(isSelected ? null : sub)}
                        style={{ minHeight: '38px', minWidth: '44px' }}
                        className={`px-3 py-1 rounded-xl text-xs font-medium cursor-pointer border transition-all duration-155 active:scale-100 ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsManageSubsOpen(true)}
                  style={{ minHeight: '44px' }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/20 dark:border-amber-500/30 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer outline-none shrink-0"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{lang === 'ml' ? 'സബ്ബ്സ് എഡിറ്റ് ചെയ്യുക' : 'Edit Sub-categories'}</span>
                </button>
              </div>

              {/* List of Products belonging to this Category */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-455 dark:text-slate-400 uppercase tracking-widest">
                    Catalog Products ({
                      products.filter(p => p.categoryId === selectedCategory.id && (!selectedSubcategory || p.subcategory === selectedSubcategory)).length
                    })
                  </h4>
                  <button
                    onClick={() => {
                      setAddProductCategory(selectedCategory);
                      setProdSubcategory(selectedSubcategory || selectedCategory.subcategories[0] || 'General');
                      setIsAddProductOpen(true);
                    }}
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/50 px-3 py-1.5 rounded-xl cursor-pointer outline-none transition-all duration-150 active:scale-95 shadow-2xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Product
                  </button>
                </div>
                
                {products.filter(p => p.categoryId === selectedCategory.id).length === 0 ? (
                  <div className="py-12 text-center text-slate-450 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                    <p className="text-sm font-semibold">No registered products found</p>
                    <p className="text-xs mt-1 mb-4 text-slate-400">Add items under this category to populate here.</p>
                    <button
                      onClick={() => {
                        setAddProductCategory(selectedCategory);
                        setProdSubcategory(selectedCategory.subcategories[0] || 'General');
                        setIsAddProductOpen(true);
                      }}
                      className="mx-auto flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer outline-none"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add First Product
                    </button>
                  </div>
                ) : products.filter(p => p.categoryId === selectedCategory.id && (!selectedSubcategory || p.subcategory === selectedSubcategory)).length === 0 ? (
                  <div className="py-10 text-center text-slate-450 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 animate-pulse">
                    <p className="text-sm font-semibold">No products found in "{selectedSubcategory}"</p>
                    <p className="text-xs mt-1 mb-4 text-slate-400 font-sans">Try creating a product in this subcategory or clear the current filter.</p>
                    <button
                      onClick={() => setSelectedSubcategory(null)}
                      className="mx-auto flex items-center gap-1.5 text-xs font-bold text-white bg-slate-600 hover:bg-slate-750 px-4 py-2 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer outline-none"
                    >
                      Clear Filter (Show All)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {products
                      .filter(p => p.categoryId === selectedCategory.id && (!selectedSubcategory || p.subcategory === selectedSubcategory))
                      .map(p => {
                        const totalStock = inventoryItems
                          .filter(item => item.productId === p.id)
                          .reduce((acc, item) => acc + item.stockQuantity, 0);

                        return (
                          <div 
                            key={p.id}
                            className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800/85 rounded-xl p-3 flex gap-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <img 
                              src={p.images[0] || 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500'} 
                              alt={p.name}
                              className="w-14 h-14 object-cover rounded-xl border border-slate-200 dark:border-slate-800 shrink-0"
                            />
                            
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between gap-1.5">
                                  <div className="flex-1 min-w-0">
                                    <h5 className="text-xs font-black text-slate-900 dark:text-slate-100 truncate pr-1">
                                      {p.name}
                                    </h5>
                                    <p className="text-[10px] text-slate-450 dark:text-slate-505 truncate mt-0.5">
                                      SKU: {p.sku} | Barcode: {p.barcode}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="font-mono text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                                      ₹{p.price.toFixed(2)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => startEditProduct(p)}
                                      title="Edit Product"
                                      style={{ minWidth: '28px', minHeight: '28px' }}
                                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-emerald-600 rounded-lg cursor-pointer transition-colors flex items-center justify-center outline-none"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 mt-1 flex-wrap">
                                <span className="text-[10px] font-medium text-slate-400 truncate">
                                  Brand: <span className="font-semibold text-slate-600 dark:text-slate-350">{p.brand}</span>
                                </span>
                                
                                <div className="flex items-center gap-1.5">
                                  {damagedRecords && damagedRecords.filter(log => log.productId === p.id).reduce((sum, log) => sum + log.quantity, 0) > 0 && (
                                    <span className="text-[9.5px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-955/20 dark:text-rose-400 px-1.5 py-0.5 rounded flex items-center gap-1">
                                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                                      {damagedRecords.filter(log => log.productId === p.id).reduce((sum, log) => sum + log.quantity, 0)} {lang === 'ml' ? 'കേടുവന്നവ' : 'Damaged'}
                                    </span>
                                  )}
                                  <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                                    totalStock <= 10 
                                      ? 'bg-amber-100 text-amber-805 dark:bg-amber-955/40 dark:text-amber-400' 
                                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                                  }`}>
                                    {totalStock} in stock
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
              
              {/* Drawer footer */}
              <div className="p-4 border-t border-slate-150 dark:border-slate-800 shrink-0 bg-slate-55 dark:bg-slate-950/20 text-center">
                <button 
                  onClick={() => setSelectedCategory(null)}
                  className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-755 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Close Drawer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Category Modal Overlay */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => setIsAddOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-155 dark:border-slate-800 mb-4">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Add New Category</span>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-805 dark:hover:text-slate-200 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Beverages & Chai"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Description</label>
                  <textarea
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Brief summary of category items..."
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-0.5">Subcategories</label>
                  <span className="text-[10px] text-slate-400 block mb-1.5">Separate multiple subcategories with commas</span>
                  <input
                    type="text"
                    value={newCatSubs}
                    onChange={(e) => setNewCatSubs(e.target.value)}
                    placeholder="e.g. Green Tea, Filter Coffee, Instant Tea"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Cover Photo Drag & Drop Upload Options */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-705 dark:text-slate-300 block mb-1">Category Cover Photo</label>
                  
                  {/* Photo upload Box drag and drop */}
                  <div 
                    className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                      dragOver 
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20' 
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handlePhotoUpload(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handlePhotoUpload(e.target.files[0]);
                        }
                      }}
                    />
                    {newCatImg && (newCatImg.startsWith('data:') || newCatImg.startsWith('blob:')) ? (
                      <div className="flex items-center gap-3 justify-center">
                        <img src={newCatImg} alt="category preview" className="w-10 h-10 object-cover rounded-lg border border-slate-250 dark:border-slate-700" />
                        <div className="text-left">
                          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">✓ Photo Selected</p>
                          <p className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Click / drop new to replace</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1">
                        <Upload className="h-4 w-4 text-slate-400 dark:text-slate-550 mb-1" />
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Upload category photo or <span className="text-emerald-600 dark:text-emerald-400 underline font-bold cursor-pointer">browse</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Image Link Input */}
                  <div>
                    <div className="flex items-center justify-between text-[9px] text-slate-405 font-bold uppercase tracking-wider mb-1">
                      <span>Or paste cover image URL</span>
                      {newCatImg && (
                        <button 
                          type="button" 
                          onClick={() => setNewCatImg('')}
                          className="text-rose-500 hover:text-rose-600 font-bold hover:underline cursor-pointer lowercase"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={newCatImg}
                      onChange={(e) => setNewCatImg(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="cat-featured"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 border-slate-300 dark:border-slate-700 rounded focus:ring-emerald-500 dark:bg-slate-800"
                  />
                  <label htmlFor="cat-featured" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    Feature on dashboard display panel
                  </label>
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 font-bold cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 duration-100"
                    style={{ minHeight: '38px' }}
                  >
                    Add Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Category Modal Overlay */}
      <AnimatePresence>
        {isEditOpen && editingCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => {
              setEditingCategory(null);
              setIsEditOpen(false);
            }} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-155 dark:border-slate-800 mb-4 font-sans">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Edit Category</span>
                <button onClick={() => {
                  setEditingCategory(null);
                  setIsEditOpen(false);
                }} className="text-slate-400 hover:text-slate-805 dark:hover:text-slate-200 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditCategory} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editCatName}
                    onChange={(e) => setEditCatName(e.target.value)}
                    placeholder="e.g. Beverages & Chai"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Description</label>
                  <textarea
                    value={editCatDesc}
                    onChange={(e) => setEditCatDesc(e.target.value)}
                    placeholder="Brief summary of category items..."
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-0.5">Subcategories</label>
                  <span className="text-[10px] text-slate-400 block mb-1.5 font-sans">Separate multiple subcategories with commas</span>
                  <input
                    type="text"
                    value={editCatSubs}
                    onChange={(e) => setEditCatSubs(e.target.value)}
                    placeholder="e.g. Green Tea, Filter Coffee, Instant Tea"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Cover Photo Drag & Drop Upload Options */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-705 dark:text-slate-300 block mb-1">Category Cover Photo</label>
                  
                  {/* Photo upload Box drag and drop */}
                  <div 
                    className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all ${
                      editDragOver 
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20' 
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    onDragOver={(e) => { e.preventDefault(); setEditDragOver(true); }}
                    onDragLeave={() => setEditDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setEditDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handlePhotoUploadForEdit(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => editFileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      ref={editFileInputRef} 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                           handlePhotoUploadForEdit(e.target.files[0]);
                        }
                      }}
                    />
                    {editCatImg && (editCatImg.startsWith('data:') || editCatImg.startsWith('blob:')) ? (
                      <div className="flex items-center gap-3 justify-center">
                        <img src={editCatImg} alt="category preview" className="w-10 h-10 object-cover rounded-lg border border-slate-250 dark:border-slate-700" />
                        <div className="text-left font-sans">
                          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-sans">✓ Photo Selected</p>
                          <p className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Click / drop new to replace</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1">
                        <Upload className="h-4 w-4 text-slate-400 dark:text-slate-550 mb-1" />
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">
                          Upload category photo or <span className="text-emerald-600 dark:text-emerald-400 underline font-bold cursor-pointer font-sans">browse</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Image Link Input */}
                  <div>
                    <div className="flex items-center justify-between text-[9px] text-slate-405 font-bold uppercase tracking-wider mb-1 font-sans">
                      <span>Or paste cover image URL</span>
                      {editCatImg && (
                        <button 
                          type="button" 
                          onClick={() => setEditCatImg('')}
                          className="text-rose-500 hover:text-rose-600 font-bold hover:underline cursor-pointer lowercase"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={editCatImg}
                      onChange={(e) => setEditCatImg(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="edit-cat-featured"
                    checked={editIsFeatured}
                    onChange={(e) => setEditIsFeatured(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 border-slate-300 dark:border-slate-700 rounded focus:ring-emerald-500 dark:bg-slate-800"
                  />
                  <label htmlFor="edit-cat-featured" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none font-sans">
                    Feature on dashboard display panel
                  </label>
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(null);
                      setIsEditOpen(false);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 font-bold cursor-pointer font-sans"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 duration-100 font-sans"
                    style={{ minHeight: '38px' }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Product Modal Overlay (Category Contextual UI) */}
      <AnimatePresence>
        {isAddProductOpen && addProductCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
            <div className="absolute inset-0" onClick={() => setIsAddProductOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">Create Product SKU</span>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Adding to Category: <span className="text-emerald-600 dark:text-emerald-400">{addProductCategory.name}</span></h3>
                </div>
                <button onClick={() => setIsAddProductOpen(false)} className="text-slate-400 hover:text-slate-805 dark:hover:text-slate-200 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                {/* 1. Name & Brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Organic Green Tea Bags"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Brand</label>
                    <input
                      type="text"
                      value={prodBrand}
                      onChange={(e) => setProdBrand(e.target.value)}
                      placeholder="e.g. Tata Tea or Organic India"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. SKU & Barcode Generation */}
                <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800 p-3 rounded-xl space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-450 uppercase">
                    <span>Identifiers</span>
                    {prodName ? (
                      <button 
                        type="button" 
                        onClick={autogenerateSkuAndBarcode} 
                        className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer lowercase font-medium flex items-center gap-1"
                      >
                        ⚡ Autogenerate SKU & Barcode
                      </button>
                    ) : (
                      <span className="text-slate-400 font-normal lowercase">Type name above to unlock auto-generation</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">SKU Code *</label>
                      <input
                        type="text"
                        required
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        placeholder="e.g. GRN-TEA-250"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-605 dark:text-slate-400 block mb-1">Barcode Bar Tag (Optional)</label>
                      <input
                        type="text"
                        value={prodBarcode}
                        onChange={(e) => setProdBarcode(e.target.value)}
                        placeholder="e.g. 8901030752538 (or generated)"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Pricing Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Sale Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="99.00"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Estimated Cost Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={prodCostPrice}
                      onChange={(e) => setProdCostPrice(e.target.value)}
                      placeholder="e.g. 60.00"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 4. Subcategory selection inside category */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Subcategory *</label>
                  <select
                    value={prodSubcategory}
                    onChange={(e) => setProdSubcategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    {addProductCategory.subcategories.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                    <option value="General">General</option>
                  </select>
                </div>

                {/* 5. Size and Color Variants */}
                <div className="border border-slate-200 dark:border-slate-800 p-3 rounded-2xl space-y-3.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Standard Variant Configurations</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">Size Setting</label>
                      <input
                        type="text"
                        value={prodSize}
                        onChange={(e) => setProdSize(e.target.value)}
                        placeholder="e.g. 250g or Large"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">Color/Aroma</label>
                      <input
                        type="text"
                        value={prodColor}
                        onChange={(e) => setProdColor(e.target.value)}
                        placeholder="e.g. Jasmine or Green"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Destination Warehouse & Stock Allocation */}
                <div className="border border-emerald-150 dark:border-emerald-900 bg-emerald-50/20 dark:bg-emerald-950/5 p-3 rounded-2xl space-y-3">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block font-mono">Stock & Warehouse Allocation</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Select Warehouse *</label>
                      <select
                        required
                        value={prodWarehouseId}
                        onChange={(e) => setProdWarehouseId(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-semibold cursor-pointer"
                      >
                        {warehouses && warehouses.length > 0 ? (
                          warehouses.map(wh => (
                            <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                          ))
                        ) : (
                          <option value="wh-main">Central Metro Warehouse (wh-main)</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Initial Stock Quantity *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={prodInitialStock}
                        onChange={(e) => setProdInitialStock(e.target.value)}
                        placeholder="e.g. 50"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* 7. Product Description */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Description</label>
                  <textarea
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    placeholder="Provide any catalog specifications..."
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none resize-none"
                  />
                </div>

                {/* 7. Image link */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Image Link URL</label>
                  <input
                    type="url"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-sans"
                  />
                </div>

                {/* Submit button bar */}
                <div className="flex gap-2 justify-end pt-3 border-t border-slate-150 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddProductOpen(false)}
                    className="text-xs text-slate-400 hover:text-slate-805 dark:hover:text-slate-300 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 duration-100 flex items-center gap-1.5"
                    style={{ minHeight: '38px' }}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Save Product in Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Product Modal Overlay */}
      <AnimatePresence>
        {isEditProductOpen && editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
            <div className="absolute inset-0" onClick={() => setIsEditProductOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">Edit Product specs</span>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Product: <span className="text-emerald-600 dark:text-emerald-400">{editingProduct.name}</span></h3>
                </div>
                <button onClick={() => setIsEditProductOpen(false)} className="text-slate-400 hover:text-slate-805 dark:hover:text-slate-200 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditProduct} className="space-y-4">
                {/* 1. Name & Brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={editProdName}
                      onChange={(e) => setEditProdName(e.target.value)}
                      placeholder="e.g. Organic Green Tea Bags"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Brand</label>
                    <input
                      type="text"
                      value={editProdBrand}
                      onChange={(e) => setEditProdBrand(e.target.value)}
                      placeholder="e.g. Tata Tea"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. SKU & Barcode Generation */}
                <div className="bg-slate-50/50 dark:bg-slate-955/20 border border-slate-150 dark:border-slate-800 p-3 rounded-xl space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-450 uppercase">
                    <span>Identifiers</span>
                    {editProdName ? (
                      <button 
                        type="button" 
                        onClick={autogenerateEditSkuAndBarcode} 
                        className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer lowercase font-medium flex items-center gap-1"
                      >
                        ⚡ Autogenerate SKU & Barcode
                      </button>
                    ) : (
                      <span className="text-slate-400 font-normal lowercase font-sans">Type name above to unlock auto-generation</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">SKU Code *</label>
                      <input
                        type="text"
                        required
                        value={editProdSku}
                        onChange={(e) => setEditProdSku(e.target.value)}
                        placeholder="e.g. GRN-TEA-250"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-605 dark:text-slate-400 block mb-1">Barcode Bar (Optional)</label>
                      <input
                        type="text"
                        value={editProdBarcode}
                        onChange={(e) => setEditProdBarcode(e.target.value)}
                        placeholder="e.g. 8901030752538"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Pricing Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Sale Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={editProdPrice}
                      onChange={(e) => setEditProdPrice(e.target.value)}
                      placeholder="99.00"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-bold text-emerald-600 dark:text-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Cost Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editProdCostPrice}
                      onChange={(e) => setEditProdCostPrice(e.target.value)}
                      placeholder="e.g. 60.00"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 4. Subcategory selection inside category */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Subcategory *</label>
                  <select
                    value={editProdSubcategory}
                    onChange={(e) => setEditProdSubcategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none font-bold"
                  >
                    {selectedCategory && selectedCategory.subcategories.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                    <option value="General">General</option>
                  </select>
                </div>

                {/* 5. Size and Color Variants */}
                <div className="border border-slate-200 dark:border-slate-800 p-3 rounded-2xl space-y-3.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Variant Configurations</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">Size Setting</label>
                      <input
                        type="text"
                        value={editProdSize}
                        onChange={(e) => setEditProdSize(e.target.value)}
                        placeholder="e.g. 250g"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-1">Color/Aroma</label>
                      <input
                        type="text"
                        value={editProdColor}
                        onChange={(e) => setEditProdColor(e.target.value)}
                        placeholder="e.g. Jasmine"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Product Description */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Description</label>
                  <textarea
                    value={editProdDescription}
                    onChange={(e) => setEditProdDescription(e.target.value)}
                    placeholder="Provide spec details..."
                    rows={2}
                    className="w-full bg-slate-55 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none resize-none"
                  />
                </div>

                {/* 7. Image link */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Product Image Link URL</label>
                  <input
                    type="url"
                    value={editProdImage}
                    onChange={(e) => setEditProdImage(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Submit button bar */}
                <div className="flex gap-2 justify-end pt-3 border-t border-slate-150 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEditProductOpen(false)}
                    className="text-xs text-slate-400 hover:text-slate-805 dark:hover:text-slate-300 font-bold cursor-pointer font-sans"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 duration-100 flex items-center gap-1.5 font-sans"
                    style={{ minHeight: '38px' }}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Save Specifications
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manage Subcategories Modal Overlay */}
      <AnimatePresence>
        {isManageSubsOpen && selectedCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => {
              setIsManageSubsOpen(false);
              setEditingSubName(null);
            }} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10 max-h-[85vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">Subcategory settings</span>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Category: <span className="text-emerald-600 dark:text-emerald-400">{selectedCategory.name}</span></h3>
                </div>
                <button 
                  onClick={() => {
                    setIsManageSubsOpen(false);
                    setEditingSubName(null);
                  }} 
                  className="text-slate-400 hover:text-slate-805 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Add New Subcategory Form */}
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800 p-4 rounded-xl mb-4 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Add New Subcategory</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubInput}
                    onChange={(e) => setNewSubInput(e.target.value)}
                    placeholder="e.g. Herbal, Bags, Gift Box"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSubcategoryAction(newSubInput);
                      }
                    }}
                    className="flex-grow bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addSubcategoryAction(newSubInput)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs shrink-0 flex items-center gap-1 active:scale-95 duration-100"
                    style={{ minHeight: '34px' }}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </div>

              {/* Subcategories Directory */}
              <div className="space-y-3.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Current Subcategories List ({selectedCategory.subcategories.length})</span>
                
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {selectedCategory.subcategories.map(sub => {
                    const isEditing = editingSubName === sub;
                    const connectedProductsCount = products.filter(
                      p => p.categoryId === selectedCategory.id && p.subcategory === sub
                    ).length;

                    return (
                      <div 
                        key={sub}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                          isEditing 
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-250 dark:border-emerald-900/40' 
                            : 'bg-white dark:bg-slate-800 border-slate-150 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                        }`}
                      >
                        {isEditing ? (
                          <div className="flex-grow flex items-center gap-2">
                            <input
                              type="text"
                              value={editingSubValue}
                              onChange={(e) => setEditingSubValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  renameSubcategoryAction(sub, editingSubValue);
                                } else if (e.key === 'Escape') {
                                  setEditingSubName(null);
                                }
                              }}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs px-2.5 py-1.5 rounded-lg text-slate-850 dark:text-slate-100 focus:outline-emerald-500 font-medium"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => renameSubcategoryAction(sub, editingSubValue)}
                              title="Save New Name"
                              className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer flex items-center justify-center outline-none shrink-0"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSubName(null)}
                              title="Cancel Edit"
                              className="p-1.5 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-lg hover:bg-slate-300 active:scale-95 cursor-pointer flex items-center justify-center outline-none shrink-0"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="min-w-0 flex-grow">
                              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block truncate">{sub}</span>
                              <span className="text-[9px] text-slate-400 font-medium">
                                {connectedProductsCount} associated products
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSubName(sub);
                                  setEditingSubValue(sub);
                                }}
                                title={`Rename ${sub}`}
                                style={{ minWidth: '28px', minHeight: '28px' }}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-emerald-500 rounded-lg cursor-pointer transition-colors flex items-center justify-center outline-none"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteSubcategoryAction(sub)}
                                title={`Delete ${sub}`}
                                style={{ minWidth: '28px', minHeight: '28px' }}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500 rounded-lg cursor-pointer transition-colors flex items-center justify-center outline-none"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Close Button footer bar */}
              <div className="mt-6 pt-3 border-t border-slate-150 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsManageSubsOpen(false);
                    setEditingSubName(null);
                  }}
                  className="bg-slate-650 hover:bg-slate-750 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer active:scale-95 font-sans"
                  style={{ minHeight: '36px' }}
                >
                  Close Manager
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unified Category & Product Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[10vh] pb-4 backdrop-blur-xs">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => setIsSearchOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-10 flex flex-col max-h-[75vh]"
            >
              {/* Search Header Input bar */}
              <div className="p-4 border-b border-slate-150 dark:border-slate-800 flex items-center gap-3">
                <Search className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  placeholder={lang === 'ml' ? 'ഒരു ഉൽപ്പന്നമോ വിഭാഗമോ തിരയുക...' : 'Search categories, subcategories, products, SKUs, brands...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-grow bg-transparent text-sm text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none font-medium h-10"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-650 cursor-pointer transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-805 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {lang === 'ml' ? 'റോഡ് ചെയ്യുക' : 'Cancel'}
                </button>
              </div>

              {/* Scrollable Search Results Area */}
              <div className="flex-grow p-5 overflow-y-auto space-y-6">
                {searchQuery.trim() === '' ? (
                  /* Initial default suggestions state when input is empty */
                  <div className="space-y-4">
                    <div className="text-center py-6">
                      <div className="h-12 w-12 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <Search className="h-6 w-6" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-750 dark:text-slate-200">
                        {lang === 'ml' ? 'എല്ലാം ഒരൊറ്റ തിരച്ചിലിൽ' : 'Unified Search Engine'}
                      </h4>
                      <p className="text-xs text-slate-405 dark:text-slate-450 max-w-sm mx-auto mt-1 font-sans">
                        {lang === 'ml' 
                          ? 'വിഭാഗങ്ങൾ, ഉപവിഭാഗങ്ങൾ, ഉൽപ്പന്ന നാമങ്ങൾ, SKU കോഡുകൾ എന്നിവ ഉടനടി കണ്ടെത്തുക.' 
                          : 'Type to locate categories, subcategories, product names, brands, or SKU numbers instantly.'}
                      </p>
                    </div>

                    {/* Quick Category Shortcuts */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Quick Browse Categories</span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {categories.slice(0, 6).map(c => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(c);
                              setSelectedSubcategory(null);
                              setIsSearchOpen(false);
                            }}
                            className="p-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-150 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 rounded-xl text-left transition-all active:scale-95 duration-100 cursor-pointer flex items-center justify-between group"
                          >
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{c.name}</span>
                            <span className="text-[9px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono group-hover:bg-emerald-600 group-hover:text-white duration-100">
                              {products.filter(p => p.categoryId === c.id).length}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Filtered search results state */
                  <div className="space-y-6">
                    
                    {/* 1. Category Matching Section */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-2">
                        Matching Categories ({
                          categories.filter(c => 
                            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.subcategories.some(sub => sub.toLowerCase().includes(searchQuery.toLowerCase()))
                          ).length
                        })
                      </span>

                      {categories.filter(c => 
                        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        c.subcategories.some(sub => sub.toLowerCase().includes(searchQuery.toLowerCase()))
                      ).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No categories match your search.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {categories.filter(c => 
                            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.subcategories.some(sub => sub.toLowerCase().includes(searchQuery.toLowerCase()))
                          ).map(c => {
                            const productCount = products.filter(p => p.categoryId === c.id).length;
                            return (
                              <div
                                key={c.id}
                                onClick={() => {
                                  setSelectedCategory(c);
                                  setSelectedSubcategory(null);
                                  setIsSearchOpen(false);
                                }}
                                className="p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800/80 border border-slate-150 dark:border-slate-800 rounded-xl cursor-pointer transition-colors flex items-center justify-between gap-3 group"
                              >
                                <div className="min-w-0 flex-grow">
                                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{c.name}</span>
                                  {c.subcategories && (
                                    <span className="text-[9px] text-slate-400 block truncate mt-0.5">
                                      Subs: {c.subcategories.join(', ')}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-350 px-2 py-0.5 rounded-lg shrink-0 font-mono">
                                  {productCount} item{productCount !== 1 ? 's' : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* 2. Product Matching Section */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-2">
                        Matching Products ({
                          products.filter(p => 
                            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.subcategory?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description?.toLowerCase().includes(searchQuery.toLowerCase())
                          ).length
                        })
                      </span>

                      {products.filter(p => 
                        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.subcategory?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
                      ).length === 0 ? (
                        <p className="text-xs text-slate-400 italic font-sans">No products match your search.</p>
                      ) : (
                        <div className="space-y-2">
                          {products.filter(p => 
                            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.subcategory?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description?.toLowerCase().includes(searchQuery.toLowerCase())
                          ).map(p => {
                            const pCategory = categories.find(c => c.id === p.categoryId);
                            return (
                              <div
                                key={p.id}
                                onClick={() => {
                                  if (pCategory) {
                                    setSelectedCategory(pCategory);
                                    setSelectedSubcategory(p.subcategory || null);
                                  }
                                  setIsSearchOpen(false);
                                }}
                                className="p-3 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-150 dark:border-slate-800 rounded-xl cursor-pointer transition-all hover:scale-[1.005] flex items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {p.images && p.images[0] && (
                                    <img
                                      src={p.images[0]}
                                      alt={p.name}
                                      className="h-9 w-9 object-cover rounded-lg border border-slate-100 dark:border-slate-700 shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{p.name}</span>
                                      {p.brand && (
                                        <span className="text-[9px] text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-1 py-0.2 rounded-sm shrink-0">
                                          {p.brand}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                                      <span className="font-mono">SKU: {p.sku}</span>
                                      <span>•</span>
                                      <span>Category: {pCategory ? pCategory.name : 'Unknown'}</span>
                                      {p.subcategory && (
                                        <>
                                          <span>•</span>
                                          <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.2 rounded font-medium">{p.subcategory}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 flex items-center gap-2">
                                  <div>
                                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 block">₹{p.price.toFixed(2)}</span>
                                    {p.variants && p.variants[0] && (
                                      <span className="text-[9px] text-slate-405 font-sans block mt-0.5">
                                        {p.variants[0].size}/{p.variants[0].color}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Suggestions / Tip footer */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-150 dark:border-slate-800 text-[10px] text-slate-400 font-sans flex justify-between items-center px-4 rounded-b-2xl">
                <span>Tip: Click on a match to view details or select subcategory instantly.</span>
                <span className="font-semibold text-[9px] uppercase bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">ESC to Close</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product-Specific Damage Reporting & Editing Modal Overlay */}
      <AnimatePresence>
        {isDamageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs animate-duration-150">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={() => {
              setIsDamageModalOpen(false);
              setDamageProduct(null);
              setEditingDamageId(null);
              setDamageQty(1);
              setDamageReason('');
            }} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 z-10 flex flex-col max-h-[90vh] overflow-y-auto text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-800 mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-rose-500 animate-pulse" />
                  <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    {editingDamageId 
                      ? (lang === 'ml' ? 'കേടുപാട് തിരുത്തുക' : 'Edit Damage Log Entry') 
                      : (lang === 'ml' ? 'കേടുപാടുകൾ മാനേജ് ചെയ്യുക' : 'Report Damaged Product')}
                  </span>
                </div>
                <button 
                  onClick={() => {
                    setIsDamageModalOpen(false);
                    setDamageProduct(null);
                    setEditingDamageId(null);
                    setDamageQty(1);
                    setDamageReason('');
                  }} 
                  className="text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form container */}
              <form onSubmit={handleDamageFilingSubmit} className="space-y-4">
                
                {/* Product Selection */}
                <div>
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {lang === 'ml' ? 'ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക *' : 'Select Catalog Product to Register Damages *'}
                  </label>
                  {editingDamageId ? (
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-155 dark:border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {damageProduct?.images && damageProduct.images[0] && (
                          <img 
                            src={damageProduct.images[0]} 
                            alt={damageProduct.name} 
                            className="h-9 w-9 object-cover rounded-lg border border-slate-200"
                          />
                        )}
                        <div>
                          <h4 className="text-xs font-bold text-slate-850 dark:text-slate-100">{damageProduct?.name}</h4>
                          <p className="text-[10px] text-slate-405 font-mono">SKU: {damageProduct?.sku}</p>
                        </div>
                      </div>
                      <span className="bg-amber-100/60 dark:bg-amber-950/40 text-amber-808 dark:text-amber-300 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                        Locked for Edit
                      </span>
                    </div>
                  ) : (
                    <select
                      required
                      value={damageProduct?.id || ''}
                      onChange={(e) => {
                        const prod = products.find(p => p.id === e.target.value);
                        if (prod) {
                          setDamageProduct(prod);
                          setDamageVariantId(prod.variants[0]?.id || '');
                        } else {
                          setDamageProduct(null);
                          setDamageVariantId('');
                        }
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-840 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-850 dark:text-slate-100 font-semibold cursor-pointer focus:outline-none"
                    >
                      <option value="" className="text-slate-400">-- Choose Category / Product --</option>
                      {products.map(p => {
                        const cat = categories.find(c => c.id === p.categoryId);
                        return (
                          <option key={p.id} value={p.id} className="text-slate-800 dark:text-slate-100">
                            {p.name} [{cat ? cat.name : 'Unknown Catalog'}] (SKU: {p.sku})
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                {damageProduct ? (
                  <>
                    {/* Selected Product Information & Category Details Box */}
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3.5 rounded-xl space-y-3">
                      <div className="flex items-center gap-3">
                        {damageProduct.images && damageProduct.images[0] && (
                          <img 
                            src={damageProduct.images[0]} 
                            alt={damageProduct.name} 
                            className="h-10 w-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800"
                          />
                        )}
                        <div>
                          <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">{damageProduct.name}</h4>
                          <p className="text-[10px] text-slate-450 dark:text-slate-400 font-mono">
                            SKU: {damageProduct.sku} | Barcode: {damageProduct.barcode}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2.5 border-t border-slate-150 dark:border-slate-800/60 text-[11px] text-slate-600 dark:text-slate-350">
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Category Name</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {categories.find(c => c.id === damageProduct.categoryId)?.name || 'General Catalog'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Collection Brand</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {damageProduct.brand || '---'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Selling Price</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            ₹{damageProduct.price.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Subcategory</span>
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            {damageProduct.subcategory || 'General'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Form fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Variant Selection */}
                      {damageProduct.variants && damageProduct.variants.length > 0 && (
                        <div>
                          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">Select Variant / Size *</label>
                          <select
                            required
                            value={damageVariantId}
                            onChange={(e) => setDamageVariantId(e.target.value)}
                            disabled={!!editingDamageId} // Disable editing original variant of reported record to avoid ledger mess
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus:outline-none"
                          >
                            {damageProduct.variants.map(v => (
                              <option key={v.id} value={v.id}>
                                {v.size} / {v.color} ({v.sku})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Warehouse Location selection */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">Stock Location Warehouse *</label>
                        <select
                          required
                          value={damageWarehouseId}
                          onChange={(e) => setDamageWarehouseId(e.target.value)}
                          disabled={!!editingDamageId} // Disable moving warehouse from the damage editor directly
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-707 text-xs px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus:outline-none"
                        >
                          {warehouses.map(wh => (
                            <option key={wh.id} value={wh.id}>{wh.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Quantity input */}
                      <div className="md:col-span-1">
                        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">Logged Qty *</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={damageQty}
                          onChange={(e) => setDamageQty(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-707 text-xs px-3.5 py-2.5 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none font-bold text-center"
                        />
                      </div>

                      {/* Reason description input */}
                      <div className="md:col-span-2">
                        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1 font-sans">Reason / Notes of Damage *</label>
                        <input
                          type="text"
                          required
                          value={damageReason}
                          onChange={(e) => setDamageReason(e.target.value)}
                          placeholder={lang === 'ml' ? 'കേടുപാട് കാരണം...' : 'e.g. Scratched screen, package water damage...'}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-707 text-xs px-3.5 py-2.5 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none placeholder-slate-400"
                        />
                      </div>
                    </div>

                    {/* Warning message banner */}
                    <div className="bg-rose-500/10 text-rose-700 dark:text-rose-450 border border-rose-500/20 p-3 rounded-xl text-[10px] flex gap-2">
                      <AlertTriangle className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                      <p className="leading-snug">
                        {lang === 'ml' 
                          ? 'ശ്രദ്ധിക്കുക: ഈ സാമഗ്രികൾ കേടുപാടുകളായി എഴുതിത്തള്ളുന്നത് തിരഞ്ഞെടുത്ത വെയർഹൗസിലെ ഫിസിക്കൽ സ്റ്റോക്കിൽ നിന്ന് തൽക്ഷണം കുറയ്ക്കും.' 
                          : 'Attention: filing this item as damaged will immediately write-off and deduct the requested quantity from its active warehouse stock level.'}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="p-10 text-center bg-slate-50 dark:bg-slate-950/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800/80">
                    <AlertTriangle className="h-6 w-6 text-slate-400 mx-auto mb-2 animate-bounce" />
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">No Product Selected</h5>
                    <p className="text-[11px] text-slate-450 dark:text-slate-400 max-w-sm mx-auto mt-1">
                      Choose a product from the dropdown above to view its category and supply other required details for reporting the damaged stock.
                    </p>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex gap-2 justify-end items-center pt-2 border-b border-dashed border-slate-150 dark:border-slate-800 pb-4">
                  {editingDamageId ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDamageId(null);
                          setDamageQty(1);
                          setDamageReason('');
                        }}
                        className="text-xs text-slate-550 dark:text-slate-400 hover:underline font-bold px-3 py-1.5 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                      <button
                        type="submit"
                        disabled={!damageProduct}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-97"
                      >
                        Save Damage Changes
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsDamageModalOpen(false);
                          setDamageProduct(null);
                          setDamageQty(1);
                          setDamageReason('');
                        }}
                        className="text-xs text-slate-550 dark:text-slate-400 hover:underline font-bold px-3 py-1.5 cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        disabled={!damageProduct}
                        className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-97"
                      >
                        File Damage Report
                      </button>
                    </>
                  )}
                </div>
              </form>

              {/* Product's Existing Reported Damage Register */}
              {damageProduct && (
                <div className="mt-4 flex-grow font-sans">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 font-mono text-left">
                    Recorded Damages for this Catalog Product
                  </h4>
                  
                  {(() => {
                    const itemDamages = (damagedRecords || []).filter(rec => rec.productId === damageProduct.id);
                    if (itemDamages.length === 0) {
                      return (
                        <div className="bg-slate-50 dark:bg-slate-950/20 rounded-xl p-6 text-center border border-dashed border-slate-205 dark:border-slate-800">
                          <span className="text-[11px] font-sans text-slate-400 italic block">
                            No reported damages registered for this product's variants yet.
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                        {itemDamages.map(log => (
                          <div 
                            key={log.id} 
                            className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all relative ${
                              editingDamageId === log.id 
                                ? 'bg-amber-50/40 dark:bg-amber-955/15 border-amber-400 select-none' 
                                : 'bg-white dark:bg-slate-850 border-slate-150 dark:border-slate-800 hover:border-slate-300'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{log.variantLabel}</span>
                                <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-655 dark:text-slate-300 px-1.5 py-0.2 rounded font-sans uppercase">
                                  {log.warehouseName}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-1 truncate">
                                &ldquo;{log.damageReason}&rdquo;
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right">
                                <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400 block">
                                  -{log.quantity} units
                                </span>
                                <span className="text-[9px] text-slate-450 block font-mono">
                                  {new Date(log.reportedDate || Date.now()).toLocaleDateString()}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingDamageId(log.id);
                                  setDamageVariantId(log.variantId);
                                  setDamageWarehouseId(log.warehouseId);
                                  setDamageQty(log.quantity);
                                  setDamageReason(log.damageReason);
                                }}
                                className="p-1 px-2.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:hover:bg-teal-900/40 dark:hover:text-teal-400 text-slate-600 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
