import { Product, Category, Warehouse, InventoryItem, StockHistoryLog, DamagedStockRecord, SystemNotification } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-staples',
    name: 'Atta, Rice & Staples',
    subcategories: ['Atta & Flours', 'Basmati Rice', 'Dals & Pulses', 'Ghee & Oils'],
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    featured: true,
    description: 'Premium premium chakki wheat atta, finest basmati rice, wholesome organic pulses, and cooking oils'
  },
  {
    id: 'cat-fresh',
    name: 'Fresh Produce',
    subcategories: ['Fresh Vegetables', 'Indian Fruits', 'Leafy Herbs', 'Exotic Greens'],
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    featured: true,
    description: 'Farm-fresh daily harvested local vegetables, seasonal juicy fruits, and pure herbs'
  },
  {
    id: 'cat-dairy',
    name: 'Dairy, Bread & Eggs',
    subcategories: ['Packet Milk', 'Butter & Cheese', 'Fresh Paneer', 'Bakery Breads'],
    image: 'https://images.unsplash.com/photo-1528498033943-341e540dc8e4?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    featured: true,
    description: 'Fresh pasteurized cow milk, country butter, rich paneer blocks, and bread loaves'
  },
  {
    id: 'cat-snacks',
    name: 'Snacks & Packaged Foods',
    subcategories: ['Instant Noodles', 'Namkeens & Chips', 'Spices & Masalas', 'Teas & Coffee'],
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527ec087?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    featured: false,
    description: 'Familiar Indian masalas, instant noodle lines, packed namkeens, and aromatic chai leaves'
  }
];

export const INITIAL_WAREHOUSES: Warehouse[] = [
  {
    id: 'wh-main',
    name: 'Mumbai Central Fulfillment Yard',
    location: 'Kurla Industrial Area, Sector 5, Mumbai, Maharashtra',
    code: 'MUM-MAIN-1'
  },
  {
    id: 'wh-east',
    name: 'Delhi NCR Distribution Hub',
    location: 'Okhla Phase III, Transit Port, New Delhi',
    code: 'DEL-NORTH-2'
  },
  {
    id: 'wh-south',
    name: 'Bengaluru Fresh Depot',
    location: 'Whitefield Commerce Zone, Building B, Bengaluru, Karnataka',
    code: 'BLR-SOUTH-3'
  },
  {
    id: 'wh-kochi',
    name: 'Kochi Coastal Spices Warehouse',
    location: 'Willingdon Island Port Area, Kochi, Kerala',
    code: 'KL-KOCHI-4'
  },
  {
    id: 'wh-chennai',
    name: 'Chennai Grains Logistics Yard',
    location: 'Guindy Industrial Estate, Chennai, Tamil Nadu',
    code: 'TN-CHENNAI-5'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Aashirvaad Shudh Chakki Atta',
    sku: 'AASH-ATTA-10K',
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
    ],
    price: 460.00,
    costPrice: 390.00,
    description: 'Made from the finest quality wheat grains sourced directly from farmers. 100% pure stone-milled whole wheat atta that locks in dietary fiber, yielding perfectly soft rotis.',
    brand: 'Aashirvaad',
    barcode: '8901725181221',
    categoryId: 'cat-staples',
    subcategory: 'Atta & Flours',
    rating: 4.8,
    tags: ['Best Seller', 'Staples', 'Atta', 'Fiber Rich'],
    featured: true,
    variants: [
      { id: 'v1-1', size: '10 kg Pack', color: 'Regular Grain', sku: 'AASH-ATTA-10K-REG', stock: 85 },
      { id: 'v1-2', size: '5 kg Pack', color: 'Regular Grain', sku: 'AASH-ATTA-5K-REG', stock: 5 }, // Low stock threshold item
      { id: 'v1-3', size: '10 kg Pack', color: 'Multigrain Spec', sku: 'AASH-ATTA-10K-MULTI', stock: 48 }
    ]
  },
  {
    id: 'prod-2',
    name: 'Amul Pure Cow Ghee',
    sku: 'AMUL-GHEE-1L',
    images: [
      'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
    ],
    price: 680.00,
    costPrice: 580.00,
    description: 'Pure rich aroma cow milk ghee made by India\'s leading trusted dairy cooperative. Traditional slow-cooked method imparts a nostalgic granular texture and taste.',
    brand: 'Amul',
    barcode: '8901262010045',
    categoryId: 'cat-dairy',
    subcategory: 'Butter & Cheese',
    rating: 4.9,
    tags: ['Pure Dairy', 'Bestseller', 'Aromatic'],
    featured: true,
    variants: [
      { id: 'v2-1', size: '1 Liter', color: 'Tin Container', sku: 'AMUL-GHEE-1L-TIN', stock: 12 },
      { id: 'v2-2', size: '1 Liter', color: 'Refill Pouch', sku: 'AMUL-GHEE-1L-POUCH', stock: 18 },
      { id: 'v2-3', size: '500 mL', color: 'Pet Jar', sku: 'AMUL-GHEE-500ML-JAR', stock: 0 } // Out of Stock!
    ]
  },
  {
    id: 'prod-3',
    name: 'Fortune Premium Kachi Ghani Mustard Oil',
    sku: 'FORT-MUST-1L',
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
    ],
    price: 175.00,
    costPrice: 140.00,
    description: 'Premium cold-pressed mustard oil with a strong pungent aroma and natural high-pungency kick. Perfect for regional curries and pickles.',
    brand: 'Fortune',
    barcode: '8906007281445',
    categoryId: 'cat-staples',
    subcategory: 'Ghee & Oils',
    rating: 4.6,
    tags: ['Cold Pressed', 'Healthy Cook', 'Mustard'],
    featured: false,
    variants: [
      { id: 'v3-1', size: '1 Liter Bottle', color: 'Golden Liquid', sku: 'FORT-MUST-1L-BOT', stock: 80 }
    ]
  },
  {
    id: 'prod-4',
    name: 'Tata Salt Lite (Low Sodium)',
    sku: 'TATA-SALT-1K',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
    ],
    price: 28.00,
    costPrice: 20.00,
    description: 'Vacuum evaporated iodized salt carefully formulated with 15% less sodium content to assist in high blood pressure management and lifestyle wellness.',
    brand: 'Tata',
    barcode: '8901058002316',
    categoryId: 'cat-staples',
    subcategory: 'Atta & Flours',
    rating: 4.5,
    tags: ['Low Sodium', 'Essential', 'Iodized'],
    featured: true,
    variants: [
      { id: 'v4-1', size: '1 kg Packet', color: 'Iodized Crystal', sku: 'TATA-SALT-1K-STD', stock: 7 } // Low stock threshold item (Threshold: 10)
    ]
  }
];

export const INITIAL_INVENTORY_ITEMS: InventoryItem[] = [
  // For Aashirvaad Atta 10k Regular (stock: 85)
  { id: 'inv-1', productId: 'prod-1', variantId: 'v1-1', warehouseId: 'wh-main', stockQuantity: 50, lowStockThreshold: 10, shelf: 'Shelf B2', rack: 'Rack 5' },
  { id: 'inv-2', productId: 'prod-1', variantId: 'v1-1', warehouseId: 'wh-east', stockQuantity: 35, lowStockThreshold: 10, shelf: 'Shelf A1', rack: 'Rack 2' },
  // For Aashirvaad Atta v1-2 (stock: 5 - low stock warning!)
  { id: 'inv-3', productId: 'prod-1', variantId: 'v1-2', warehouseId: 'wh-main', stockQuantity: 3, lowStockThreshold: 8, shelf: 'Shelf B2', rack: 'Rack 4' },
  { id: 'inv-4', productId: 'prod-1', variantId: 'v1-2', warehouseId: 'wh-south', stockQuantity: 2, lowStockThreshold: 8, shelf: 'Shelf C3', rack: 'Rack 1' },
  // For Aashirvaad Atta multipack v1-3 (stock: 48)
  { id: 'inv-5', productId: 'prod-1', variantId: 'v1-3', warehouseId: 'wh-main', stockQuantity: 30, lowStockThreshold: 10, shelf: 'Shelf B2', rack: 'Rack 5' },
  { id: 'inv-6', productId: 'prod-1', variantId: 'v1-3', warehouseId: 'wh-south', stockQuantity: 18, lowStockThreshold: 10, shelf: 'Shelf C3', rack: 'Rack 2' },

  // Amul Ghee
  { id: 'inv-7', productId: 'prod-2', variantId: 'v2-1', warehouseId: 'wh-main', stockQuantity: 7, lowStockThreshold: 5, shelf: 'Shelf D1', rack: 'Rack 8' },
  { id: 'inv-8', productId: 'prod-2', variantId: 'v2-1', warehouseId: 'wh-east', stockQuantity: 5, lowStockThreshold: 5, shelf: 'Shelf A4', rack: 'Rack 3' },
  { id: 'inv-9', productId: 'prod-2', variantId: 'v2-2', warehouseId: 'wh-main', stockQuantity: 10, lowStockThreshold: 5, shelf: 'Shelf D1', rack: 'Rack 8' },
  { id: 'inv-10', productId: 'prod-2', variantId: 'v2-2', warehouseId: 'wh-east', stockQuantity: 8, lowStockThreshold: 5, shelf: 'Shelf A4', rack: 'Rack 3' },
  { id: 'inv-11', productId: 'prod-2', variantId: 'v2-3', warehouseId: 'wh-main', stockQuantity: 0, lowStockThreshold: 5, shelf: 'Shelf D1', rack: 'Rack 9' },

  // Fortune Mustard Oil (expiring soon batch included!)
  { id: 'inv-12', productId: 'prod-3', variantId: 'v3-1', warehouseId: 'wh-main', stockQuantity: 40, lowStockThreshold: 15, expiryDate: '2026-06-15', shelf: 'Shelf B3', rack: 'Rack 6' }, // Near expiry! Current time: May 2026
  { id: 'inv-13', productId: 'prod-3', variantId: 'v3-1', warehouseId: 'wh-east', stockQuantity: 40, lowStockThreshold: 15, expiryDate: '2027-02-28', shelf: 'Shelf A5', rack: 'Rack 4' },

  // Tata Salt
  { id: 'inv-14', productId: 'prod-4', variantId: 'v4-1', warehouseId: 'wh-main', stockQuantity: 7, lowStockThreshold: 10, shelf: 'Shelf B1', rack: 'Rack 2' }, // Alert triggered

  // Kochi Kerala Warehouse items (Spices & Staples)
  { id: 'inv-15', productId: 'prod-1', variantId: 'v1-1', warehouseId: 'wh-kochi', stockQuantity: 25, lowStockThreshold: 10, shelf: 'Shelf A1', rack: 'Rack 3' },
  { id: 'inv-16', productId: 'prod-2', variantId: 'v2-1', warehouseId: 'wh-kochi', stockQuantity: 14, lowStockThreshold: 5, shelf: 'Shelf B2', rack: 'Rack 5' },
  { id: 'inv-17', productId: 'prod-4', variantId: 'v4-1', warehouseId: 'wh-kochi', stockQuantity: 12, lowStockThreshold: 10, shelf: 'Shelf C3', rack: 'Rack 1' },

  // Chennai Tamil Nadu Warehouse items
  { id: 'inv-18', productId: 'prod-1', variantId: 'v1-3', warehouseId: 'wh-chennai', stockQuantity: 40, lowStockThreshold: 10, shelf: 'Shelf B2', rack: 'Rack 4' },
  { id: 'inv-19', productId: 'prod-3', variantId: 'v3-1', warehouseId: 'wh-chennai', stockQuantity: 18, lowStockThreshold: 15, shelf: 'Shelf D1', rack: 'Rack 6' }
];

export const INITIAL_STOCK_HISTORY: StockHistoryLog[] = [
  {
    id: 'log-1',
    productId: 'prod-1',
    productName: 'Aashirvaad Shudh Chakki Atta',
    variantLabel: '10 kg Pack / Regular Grain',
    warehouseName: 'Mumbai Central Fulfillment Yard',
    quantity: 100,
    type: 'IN',
    reason: 'FMCG Bulk Purchase Procurement - Ref #AASH-B7720',
    date: '2026-05-10T14:30:00Z',
    operator: 'Staff Operator'
  },
  {
    id: 'log-2',
    productId: 'prod-1',
    productName: 'Aashirvaad Shudh Chakki Atta',
    variantLabel: '10 kg Pack / Regular Grain',
    warehouseName: 'Mumbai Central Fulfillment Yard',
    quantity: -15,
    type: 'OUT',
    reason: 'Hypermarket Storefront Shell Stocking - Ref #MUM-HYP-01',
    date: '2026-05-24T09:15:00Z',
    operator: 'Staff Operator'
  },
  {
    id: 'log-3',
    productId: 'prod-2',
    productName: 'Amul Pure Cow Ghee',
    variantLabel: '500 mL / Pet Jar',
    warehouseName: 'Mumbai Central Fulfillment Yard',
    quantity: -2,
    type: 'DAMAGED',
    reason: 'Jar seal found broken during pallet alignment. Written off.',
    date: '2026-05-25T11:00:00Z',
    operator: 'Store Manager'
  },
  {
    id: 'log-4',
    productId: 'prod-3',
    productName: 'Fortune Premium Kachi Ghani Mustard Oil',
    variantLabel: '1 Liter Bottle / Golden Liquid',
    warehouseName: 'Delhi NCR Distribution Hub',
    quantity: 40,
    type: 'IN',
    reason: 'Adani Wilmar Supplier Replenishment',
    date: '2026-05-26T16:45:00Z',
    operator: 'Inventory Head'
  }
];

export const INITIAL_DAMAGE_RECORDS: DamagedStockRecord[] = [
  {
    id: 'dmg-1',
    productId: 'prod-2',
    variantId: 'v2-3',
    productName: 'Amul Pure Cow Ghee',
    variantLabel: '500 mL / Pet Jar',
    warehouseId: 'wh-main',
    warehouseName: 'Mumbai Central Fulfillment Yard',
    quantity: 2,
    damageReason: 'Outer pet jar dented and safety heat-seal breached on shelf.',
    status: 'WRITTEN_OFF',
    reportedDate: '2026-05-25T11:00:00Z'
  },
  {
    id: 'dmg-2',
    productId: 'prod-1',
    variantId: 'v1-2',
    productName: 'Aashirvaad Shudh Chakki Atta',
    variantLabel: '5 kg Pack / Regular Grain',
    warehouseId: 'wh-main',
    warehouseName: 'Mumbai Central Fulfillment Yard',
    quantity: 1,
    damageReason: 'Moisture seepage found in pallet floor stacking.',
    status: 'REPORTED',
    reportedDate: '2026-05-26T08:30:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-1',
    type: 'LOW_STOCK',
    title: 'Low Stock: Aashirvaad Chakki Atta',
    message: 'Variant "5 kg Pack / Regular Grain" stock level has plummeted to 5 units (Threshold: 8).',
    date: '2026-05-26T20:10:00Z',
    read: false,
    severity: 'high'
  },
  {
    id: 'notif-2',
    type: 'EXPIRY',
    title: 'Near Expiry Warning: Fortune Mustard Oil',
    message: 'Mumbai Fulfillment Yard stock of "1 Liter Bottle" expires on 2026-06-15 (within 19 days!). Recommend clearance pricing.',
    date: '2026-05-27T02:00:00Z',
    read: false,
    severity: 'medium'
  },
  {
    id: 'notif-3',
    type: 'LOW_STOCK',
    title: 'Low Stock Alert: Tata Salt Lite',
    message: 'Tata Salt Lite "1 kg Packet" is down to 7 units in Mumbai Central (Threshold: 10 limit alert).',
    date: '2026-05-27T04:00:00Z',
    read: true,
    severity: 'low'
  }
];
