import type {
  Banner,
  Category,
  Complaint,
  Coupon,
  CustomerPreferences,
  HomepageSettings,
  InventoryLog,
  NotificationItem,
  Order,
  Product,
  RecentlyViewedRecord,
  Recommendation,
  ReturnRequest,
  Review,
  StaffActivity,
  StaffMember,
  TrackingRecord,
  UserProfile,
  WishlistItem,
} from '@/types/shopease';

export const DEFAULT_HOMEPAGE_SECTIONS: CustomerPreferences['homepageSections'] = [
  { id: 'best_sellers', label: 'Best Sellers', enabled: true, order: 1 },
  { id: 'deals', label: 'Special Deals', enabled: true, order: 2 },
  { id: 'most_liked', label: 'Most Liked', enabled: true, order: 3 },
  { id: 'recommended', label: 'Recommended Products', enabled: true, order: 4 },
  { id: 'new_arrivals', label: 'New Arrivals', enabled: true, order: 5 },
  { id: 'recently_viewed', label: 'Recently Viewed', enabled: true, order: 6 },
  { id: 'popular_categories', label: 'Popular Categories', enabled: true, order: 7 },
];

export const DEFAULT_CUSTOMER_PREFERENCES: CustomerPreferences = {
  theme: 'light',
  density: 'comfortable',
  fontSize: 'md',
  reducedAnimations: false,
  language: 'en-IN',
  currency: 'INR',
  notifications: {
    orders: true,
    deals: true,
    restocks: true,
    support: true,
  },
  privacy: {
    saveBrowsingHistory: true,
    personalizedRecommendations: true,
  },
  cardsPerRow: 4,
  homepageSections: DEFAULT_HOMEPAGE_SECTIONS,
};

const IMG = {
  heroTech: '/images/hero_flagship_tech_1796734879970.jpg',
  heroHome: '/images/hero_home_living_1796734880133.jpg',
  studioElec: '/images/cat_electronics_studio_1796734880152.jpg',
  studioLaptop: '/images/cat_laptop_workstation_1796734879514.jpg',
  studioFashion: '/images/cat_fashion_essentials_1796734881079.jpg',
  studioBeauty: '/images/cat_beauty_wellness_1796734879585.jpg',
  mobiles: '/catalog/mobiles.svg',
  laptops: '/catalog/laptops.svg',
  electronics: '/catalog/electronics.svg',
  fashion: '/catalog/fashion.svg',
  appliances: '/catalog/appliances.svg',
  beauty: '/catalog/beauty.svg',
  books: '/catalog/books.svg',
  sports: '/catalog/sports.svg',
  accessories: '/catalog/accessories.svg',
  kitchen: '/catalog/kitchen.svg',
};

export const SEED_CATEGORIES: Category[] = [
  { id: 'cat-mobiles', name: 'Mobiles', slug: 'mobiles', subcategories: ['5G Smartphones', 'Flagship Phones', 'Foldables'], image: IMG.studioElec, featured: true, displayOrder: 1, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-laptops', name: 'Laptops', slug: 'laptops', subcategories: ['Ultrabooks', 'Creator Laptops', 'Gaming Laptops'], image: IMG.studioLaptop, featured: true, displayOrder: 2, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-electronics', name: 'Electronics', slug: 'electronics', subcategories: ['Headphones', 'Speakers', 'Tablets', 'Cameras'], image: IMG.heroTech, featured: true, displayOrder: 3, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-fashion', name: 'Fashion', slug: 'fashion', subcategories: ['Knitwear', 'Footwear', 'Outerwear', 'Watches'], image: IMG.studioFashion, featured: true, displayOrder: 4, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-appliances', name: 'Home Appliances', slug: 'home-appliances', subcategories: ['Air Purifiers', 'Robot Vacuums', 'Laundry'], image: IMG.appliances, featured: true, displayOrder: 5, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-beauty', name: 'Beauty', slug: 'beauty', subcategories: ['Serums', 'Moisturizers', 'Grooming'], image: IMG.studioBeauty, featured: true, displayOrder: 6, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-books', name: 'Books', slug: 'books', subcategories: ['Design', 'Technology', 'Business', 'Fiction'], image: IMG.books, featured: false, displayOrder: 7, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-sports', name: 'Sports', slug: 'sports', subcategories: ['Running', 'Yoga & Recovery', 'Training'], image: IMG.sports, featured: false, displayOrder: 8, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-accessories', name: 'Accessories', slug: 'accessories', subcategories: ['Keyboards', 'Chargers', 'Smartwatches', 'Bags'], image: IMG.accessories, featured: true, displayOrder: 9, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'cat-kitchen', name: 'Home & Kitchen', slug: 'home-kitchen', subcategories: ['Coffee & Espresso', 'Cookware', 'Kettles'], image: IMG.heroHome, featured: true, displayOrder: 10, createdAt: '2026-10-01T08:00:00Z' },
];

function makeProduct(
  id: string,
  name: string,
  category: string,
  subcategory: string,
  brand: string,
  originalPrice: number,
  sellingPrice: number,
  stockQuantity: number,
  soldCount: number,
  likeCount: number,
  rating: number,
  reviewCount: number,
  images: string[],
  specifications: Record<string, string>,
  opts: {
    description: string;
    warranty?: string;
    deliveryEstimate?: string;
    featured?: boolean;
    dealActive?: boolean;
    dealLabel?: string;
    lowStockLimit?: number;
    reservedQuantity?: number;
    createdAt: string;
  }
): Product {
  const discountPercent = Math.max(0, Math.round(((originalPrice - sellingPrice) / originalPrice) * 100));
  return {
    id,
    name,
    category,
    subcategory,
    brand,
    description: opts.description,
    originalPrice,
    sellingPrice,
    discountPercent,
    stockQuantity,
    reservedQuantity: opts.reservedQuantity ?? Math.min(4, Math.floor(stockQuantity / 5)),
    soldCount,
    lowStockLimit: opts.lowStockLimit ?? 8,
    likeCount,
    rating,
    reviewCount,
    specifications,
    warranty: opts.warranty ?? '1 Year Manufacturer Warranty',
    deliveryEstimate: opts.deliveryEstimate ?? 'Delivery in 2–3 business days',
    images,
    status: 'active',
    featured: opts.featured ?? false,
    dealActive: opts.dealActive ?? false,
    dealLabel: opts.dealLabel ?? (opts.dealActive ? 'Limited Deal' : ''),
    createdAt: opts.createdAt,
    updatedAt: opts.createdAt,
  };
}

export const SEED_PRODUCTS: Product[] = [
  // MOBILES (4)
  makeProduct('prod-mob-1', 'Pixel 9 Pro Titanium 256GB', 'Mobiles', 'Flagship Phones', 'Google', 109999, 94999, 24, 182, 246, 4.8, 128, [IMG.studioElec, IMG.mobiles, IMG.heroTech], { Display: '6.3" LTPO OLED 120Hz', Processor: 'Tensor G4', Camera: '50MP Triple Pro', Storage: '256GB UFS 3.1', Battery: '4700 mAh' }, {
    description: 'Studio-grade triple rear camera system with Super Actua OLED display, satellite SOS, and 7 years of OS updates.',
    warranty: '1 Year Official India Warranty',
    featured: true,
    dealActive: true,
    dealLabel: '₹15,000 Off',
    createdAt: '2026-11-12T10:00:00Z',
  }),
  makeProduct('prod-mob-2', 'Galaxy S25 Ultra 512GB', 'Mobiles', 'Flagship Phones', 'Samsung', 134999, 119999, 14, 154, 198, 4.9, 94, [IMG.mobiles, IMG.studioElec, IMG.heroTech], { Display: '6.8" Dynamic AMOLED 2X', Processor: 'Snapdragon 8 Elite', Camera: '200MP Quad Tele', Storage: '512GB', Battery: '5000 mAh' }, {
    description: 'Titanium chassis flagship with integrated S-Pen, 200MP high-resolution sensor, and anti-reflective Gorilla Armor.',
    warranty: '1 Year Samsung India Warranty',
    featured: true,
    createdAt: '2026-11-01T09:00:00Z',
  }),
  makeProduct('prod-mob-3', 'OnePlus 13R 5G (12GB/256GB)', 'Mobiles', '5G Smartphones', 'OnePlus', 44999, 39999, 42, 220, 165, 4.6, 210, [IMG.mobiles, IMG.heroTech], { Display: '6.78" ProXDR 120Hz', Processor: 'Snapdragon 8 Gen 3', Charging: '80W SuperVOOC', Storage: '256GB', Battery: '6000 mAh' }, {
    description: 'Flagship endurance 5G smartphone featuring a silicon-carbon 6000mAh battery and smooth OxygenOS 15.',
    dealActive: true,
    dealLabel: 'Festive Drop',
    createdAt: '2026-12-03T11:30:00Z',
  }),
  makeProduct('prod-mob-4', 'Nothing Phone (3) Matte Slate', 'Mobiles', '5G Smartphones', 'Nothing', 49999, 44999, 5, 76, 112, 4.5, 64, [IMG.mobiles, IMG.studioElec], { Display: '6.7" Flexible AMOLED', Processor: 'Snapdragon 8s Gen 3', Interface: 'Glyph Matrix', Storage: '256GB', Battery: '5100 mAh' }, {
    description: 'Minimalist transparent industrial design with refined Glyph lighting alerts and clean bloat-free software.',
    lowStockLimit: 8,
    createdAt: '2026-12-06T08:15:00Z',
  }),

  // LAPTOPS (4)
  makeProduct('prod-lap-1', 'MacBook Air M4 13.6" 16GB/512GB', 'Laptops', 'Ultrabooks', 'Apple', 124900, 114900, 18, 168, 289, 4.9, 175, [IMG.studioLaptop, IMG.laptops, IMG.heroTech], { Chip: 'Apple M4 10-Core', Memory: '16GB Unified', Storage: '512GB NVMe SSD', Display: '13.6" Liquid Retina', Weight: '1.24 kg' }, {
    description: 'Whisper-quiet fanless aluminum ultrabook delivering up to 18 hours of battery life and crisp Liquid Retina color accuracy.',
    featured: true,
    createdAt: '2026-10-24T10:00:00Z',
  }),
  makeProduct('prod-lap-2', 'XPS 14 OLED Creator Edition', 'Laptops', 'Creator Laptops', 'Dell', 179990, 159990, 9, 58, 134, 4.7, 47, [IMG.laptops, IMG.studioLaptop], { Processor: 'Intel Core Ultra 7', GPU: 'RTX 4050 6GB', Memory: '32GB LPDDR5X', Storage: '1TB Gen4 SSD', Display: '14.5" 3.2K Touch OLED' }, {
    description: 'CNC machined aluminum creator laptop with seamless glass palm rest and factory-calibrated 100% DCI-P3 OLED panel.',
    dealActive: true,
    dealLabel: '₹20,000 Off',
    createdAt: '2026-11-15T12:00:00Z',
  }),
  makeProduct('prod-lap-3', 'ThinkPad X1 Carbon Gen 12', 'Laptops', 'Ultrabooks', 'Lenovo', 164900, 146900, 11, 64, 92, 4.8, 51, [IMG.laptops, IMG.studioLaptop], { Processor: 'Intel Core Ultra 7 vPro', Memory: '16GB LPDDR5X', Storage: '1TB SSD', Display: '14" 2.8K OLED Anti-Glare', Weight: '1.09 kg' }, {
    description: 'Carbon-fiber enterprise ultrabook engineered for long travel days, tactile TrackPoint keyboard, and MIL-STD durability.',
    createdAt: '2026-11-18T14:20:00Z',
  }),
  makeProduct('prod-lap-4', 'ROG Zephyrus G14 OLED (2026)', 'Laptops', 'Gaming Laptops', 'ASUS', 159990, 142990, 0, 88, 174, 4.8, 82, [IMG.laptops, IMG.heroTech], { Processor: 'AMD Ryzen 9 8945HS', GPU: 'RTX 4060 8GB', Memory: '16GB', Storage: '1TB SSD', Display: '14" 3K 120Hz Nebula OLED' }, {
    description: 'Precision CNC-milled gaming and rendering powerhouse with Slash Lighting and Pantone-validated 120Hz OLED.',
    createdAt: '2026-10-12T09:00:00Z',
  }),

  // ELECTRONICS (4)
  makeProduct('prod-elc-1', 'WH-1000XM6 Studio ANC Headphones', 'Electronics', 'Headphones', 'Sony', 34990, 27990, 35, 245, 312, 4.9, 310, [IMG.heroTech, IMG.electronics], { Driver: '30mm Carbon Fiber', ANC: 'Dual-Processor QN2', Battery: '38 Hours ANC On', Codec: 'LDAC / AAC / Multipoint', Weight: '248g' }, {
    description: 'Reference-class wireless noise cancelling headphones with adaptive studio acoustics and plush memory-foam earcups.',
    featured: true,
    dealActive: true,
    dealLabel: '20% Off',
    createdAt: '2026-10-19T10:00:00Z',
  }),
  makeProduct('prod-elc-2', 'QuietComfort Ultra Earbuds', 'Electronics', 'Headphones', 'Bose', 25900, 21490, 27, 134, 156, 4.7, 118, [IMG.studioElec, IMG.electronics], { ANC: 'CustomTune Spatial ANC', Battery: '6h + 18h Case', WaterResistance: 'IPX4', Connectivity: 'Bluetooth 5.3' }, {
    description: 'Immersive spatial audio earbuds tailored to your ear canal geometry for deep bass and whisper-quiet travel.',
    createdAt: '2026-11-20T15:00:00Z',
  }),
  makeProduct('prod-elc-3', 'iPad Air M3 11" Wi-Fi 256GB', 'Electronics', 'Tablets', 'Apple', 69900, 63900, 16, 112, 144, 4.8, 89, [IMG.electronics, IMG.heroTech], { Chip: 'Apple M3', Display: '11" Liquid Retina', Storage: '256GB', PencilSupport: 'Apple Pencil Pro' }, {
    description: 'Versatile thin-and-light tablet built for sketching, reading, and split-screen productivity.',
    createdAt: '2026-12-01T11:00:00Z',
  }),
  makeProduct('prod-elc-4', 'Era 100 Compact Smart Speaker', 'Electronics', 'Speakers', 'Sonos', 29999, 24999, 19, 63, 88, 4.6, 54, [IMG.electronics, IMG.heroHome], { Audio: 'Dual-Angled Tweeters + Midwoofer', Connectivity: 'Wi-Fi 6, Bluetooth 5.0, AirPlay 2', Tuning: 'Trueplay Room Tuning' }, {
    description: 'Rich room-filling stereo acoustic architecture in a minimalist matte cylinder.',
    dealActive: true,
    dealLabel: '₹5,000 Off',
    createdAt: '2026-11-05T10:30:00Z',
  }),

  // FASHION (3)
  makeProduct('prod-fas-1', 'Merino Ribbed Crewneck Knit', 'Fashion', 'Knitwear', 'Kinetix Loom', 4999, 3499, 48, 128, 142, 4.7, 76, [IMG.studioFashion, IMG.fashion], { Material: '100% Extra-Fine Merino Wool', Fit: 'Relaxed Structured', Care: 'Cold Gentle Wash', Origin: 'Crafted in India' }, {
    description: 'Breathable heavyweight organic knitwear with reinforced ribbed cuffs and timeless neutral oat finish.',
    featured: true,
    createdAt: '2026-11-28T08:00:00Z',
  }),
  makeProduct('prod-fas-2', 'Court Minimalist Leather Sneakers', 'Fashion', 'Footwear', 'Verve Atelier', 6499, 4899, 31, 195, 205, 4.8, 162, [IMG.studioFashion, IMG.fashion], { Upper: 'Full-Grain Italian Calfskin', Sole: 'Natural Gum Rubber Cup-Sole', Footbed: 'Ortholite Cushion', Sizing: 'True to UK/IN Size' }, {
    description: 'Hand-stitched clean white court sneakers grounded by a durable natural gum sole.',
    dealActive: true,
    dealLabel: '25% Off',
    createdAt: '2026-10-30T14:00:00Z',
  }),
  makeProduct('prod-fas-3', 'Selvedge Utility Overshirt Jacket', 'Fashion', 'Outerwear', 'Indigo Works', 5499, 4299, 6, 52, 74, 4.6, 38, [IMG.fashion, IMG.studioFashion], { Fabric: '320 GSM Organic Cotton Twill', Hardware: 'Matte Corozo Buttons', Pockets: '2 Chest + 2 Side Welt' }, {
    description: 'Structured all-season overshirt tailored for layering over tees or knitwear.',
    lowStockLimit: 8,
    createdAt: '2026-12-05T13:15:00Z',
  }),

  // HOME APPLIANCES (3)
  makeProduct('prod-app-1', 'PureCool HEPA-13 Air Purifier', 'Home Appliances', 'Air Purifiers', 'Dyson', 45900, 38900, 15, 118, 167, 4.8, 93, [IMG.heroHome, IMG.appliances], { Coverage: 'Up to 600 sq ft', Filtration: '360° Glass HEPA + Carbon', CADR: '420 m³/h', Noise: '24 dB Night Mode' }, {
    description: 'Captures 99.97% of PM2.5, allergens, and VOCs with real-time AQI display and whisper-quiet sleep oscillation.',
    warranty: '2 Years Dyson India Warranty',
    featured: true,
    dealActive: true,
    dealLabel: '₹7,000 Off',
    createdAt: '2026-11-08T09:00:00Z',
  }),
  makeProduct('prod-app-2', 'S8 Pro LiDAR Robot Vacuum & Mop', 'Home Appliances', 'Robot Vacuums', 'Roborock', 59990, 49990, 12, 67, 119, 4.7, 58, [IMG.appliances, IMG.heroHome], { Suction: '6000 Pa HyperForce', Navigation: '3D Structured Light + LiDAR', Battery: '180 min Runtime', Mop: 'VibraRise Sonic Mopping' }, {
    description: 'Automated multi-floor LiDAR mapping with auto-lifting sonic mop pad for seamless hardwood and rug cleaning.',
    warranty: '1 Year Warranty + Service Pickup',
    createdAt: '2026-11-22T10:00:00Z',
  }),
  makeProduct('prod-app-3', 'EcoBubble 8kg Front-Load Washer', 'Home Appliances', 'Laundry', 'Samsung', 42990, 35490, 8, 44, 61, 4.6, 39, [IMG.appliances], { Capacity: '8 kg', Motor: 'Digital Inverter 1400 RPM', EnergyRating: '5-Star BEE', Steam: 'Hygiene Steam Cycle' }, {
    description: 'Energy-efficient front-load washing machine with AI wash cycle sensing and hygiene steam care.',
    warranty: '2 Years Comprehensive + 20 Years Motor',
    createdAt: '2026-10-16T11:00:00Z',
  }),

  // BEAUTY (3)
  makeProduct('prod-bty-1', '15% Vitamin C + Ferulic Radiance Serum', 'Beauty', 'Serums', 'Solis Botanics', 2450, 1890, 64, 310, 275, 4.9, 240, [IMG.studioBeauty, IMG.beauty], { Volume: '30 ml Amber UV Glass', KeyActives: '15% L-Ascorbic Acid, Ferulic, Vit E', SkinType: 'All Skin Types', Fragrance: 'Fragrance-Free' }, {
    description: 'Clinically stabilized antioxidant serum housed in UV-protective amber glass for luminous, even skin tone.',
    warranty: 'Dermatologically Tested · 24M Shelf Life',
    featured: true,
    createdAt: '2026-11-10T07:30:00Z',
  }),
  makeProduct('prod-bty-2', 'Ceramide Barrier Repair Cream', 'Beauty', 'Moisturizers', 'Solis Botanics', 1850, 1490, 53, 186, 152, 4.8, 132, [IMG.studioBeauty, IMG.beauty], { Volume: '50 g Ceramic Jar', KeyActives: '5-Ceramide Complex + Squalane', Texture: 'Whipped Non-Comedogenic' }, {
    description: 'Deep restorative daily moisturizer formulated with bio-identical ceramides and botanical squalane.',
    dealActive: true,
    dealLabel: 'Save ₹360',
    createdAt: '2026-12-02T09:45:00Z',
  }),
  makeProduct('prod-bty-3', 'Precision Titanium Trimmer Kit', 'Beauty', 'Grooming', 'Braun', 6499, 5199, 22, 97, 83, 4.7, 71, [IMG.beauty, IMG.studioBeauty], { Blades: 'Lifetime Sharp ProBlade', Runtime: '100 min Li-Ion', Waterproof: '100% Wet & Dry', Attachments: '9 Precision Combs' }, {
    description: 'All-in-one waterproof beard and body grooming kit with AutoSense motor technology.',
    warranty: '2 Years Official Warranty',
    createdAt: '2026-11-14T16:00:00Z',
  }),

  // BOOKS (3)
  makeProduct('prod-bok-1', 'The Design of Everyday Things (Revised)', 'Books', 'Design', 'Basic Books', 899, 649, 75, 265, 194, 4.9, 320, [IMG.books], { Author: 'Don Norman', Format: 'Paperback · 368 Pages', Language: 'English', ISBN: '978-0465050659' }, {
    description: 'Essential foundational guide to human-centered industrial and interaction design.',
    warranty: 'Original Publisher Print',
    createdAt: '2026-10-05T10:00:00Z',
  }),
  makeProduct('prod-bok-2', 'Designing Data-Intensive Applications', 'Books', 'Technology', "O'Reilly Media", 2499, 1899, 34, 178, 221, 4.9, 215, [IMG.books], { Author: 'Martin Kleppmann', Format: 'Paperback · 616 Pages', Language: 'English', Edition: 'India Edition' }, {
    description: 'Deep exploration of distributed systems, consensus, storage engines, and scalable architectures.',
    warranty: 'Original Publisher Print',
    createdAt: '2026-10-18T10:00:00Z',
  }),
  makeProduct('prod-bok-3', 'Atomic Habits: Proven Framework', 'Books', 'Business', 'Penguin Random House', 799, 529, 90, 412, 340, 4.8, 540, [IMG.books], { Author: 'James Clear', Format: 'Hardcover · 320 Pages', Language: 'English' }, {
    description: 'Practical blueprint for building compounding daily habits and breaking unproductive patterns.',
    warranty: 'Original Publisher Print',
    dealActive: true,
    dealLabel: '34% Off',
    createdAt: '2026-12-04T08:00:00Z',
  }),

  // SPORTS (3)
  makeProduct('prod-spt-1', 'CarbonPlate Pro Marathon Shoes', 'Sports', 'Running', 'StrideLab', 13999, 11499, 19, 82, 118, 4.8, 67, [IMG.sports, IMG.studioFashion], { Midsole: 'Nitrogen-Infused PEBA Foam', Plate: 'Full-Length Carbon Fiber', Drop: '8 mm', Weight: '204 g (UK 8)' }, {
    description: 'Race-day marathon trainers engineered for maximum energy return and breathable engineered mesh lockdown.',
    createdAt: '2026-11-26T09:00:00Z',
  }),
  makeProduct('prod-spt-2', 'Natural Cork & Rubber Yoga Mat 6mm', 'Sports', 'Yoga & Recovery', 'PranaCraft', 3499, 2699, 41, 146, 131, 4.7, 92, [IMG.sports], { Material: 'FSC Portuguese Cork + Tree Rubber', Thickness: '6 mm High-Density', Dimensions: '183 x 66 cm', Grip: 'Sweat-Activated Non-Slip' }, {
    description: 'Antimicrobial natural cork surface bonded to dense tree rubber for joint support and wet-grip stability.',
    createdAt: '2026-11-11T09:00:00Z',
  }),
  makeProduct('prod-spt-3', 'Deep-Tissue Percussion Massager', 'Sports', 'Training', 'Therabody', 24999, 19999, 13, 59, 96, 4.8, 48, [IMG.sports, IMG.electronics], { StallForce: '18 kg QuietForce', Speeds: '5 Levels (1750–2400 PPM)', Battery: '120 min USB-C', Attachments: '5 Closed-Cell Foam Tips' }, {
    description: 'Brushless percussion recovery tool designed to relieve muscle soreness and accelerate post-run recovery.',
    dealActive: true,
    dealLabel: '₹5,000 Off',
    createdAt: '2026-12-01T14:00:00Z',
  }),

  // ACCESSORIES (3)
  makeProduct('prod-acc-1', 'Keychron Q1 Pro Wireless Mechanical Keyboard', 'Accessories', 'Keyboards', 'Keychron', 19999, 16999, 21, 143, 218, 4.9, 137, [IMG.studioLaptop, IMG.accessories], { Body: '6063 CNC Machined Aluminum', Switches: 'Gateron Jupiter Banana', Connectivity: 'Bluetooth 5.1 / Wired USB-C', Firmware: 'QMK & VIA Programmable' }, {
    description: 'Double-gasket mount wireless mechanical keyboard with hot-swappable PCB and PBT keycaps.',
    featured: true,
    createdAt: '2026-11-03T12:00:00Z',
  }),
  makeProduct('prod-acc-2', 'Watch Series 10 GPS 46mm Slate', 'Accessories', 'Smartwatches', 'Apple', 49900, 45900, 14, 164, 232, 4.9, 149, [IMG.studioElec, IMG.accessories], { Case: '46mm Jet Black Aluminum', Display: 'Wide-Angle OLED Always-On', Sensors: 'ECG, SpO2, Water Temp', WaterRating: '50m Swimproof' }, {
    description: 'Thinnest wide-angle OLED smartwatch with fast 30-minute charging and sleep apnea notifications.',
    createdAt: '2026-11-19T10:00:00Z',
  }),
  makeProduct('prod-acc-3', '140W GaN 3-Port PD Fast Charger', 'Accessories', 'Chargers', 'Anker', 6999, 5499, 58, 210, 129, 4.8, 184, [IMG.accessories], { Output: '140W Max USB-C PD 3.1', Ports: '2x USB-C + 1x USB-A', Safety: 'ActiveShield 2.0 Thermal', CableIncluded: '1.5m 240W Braided USB-C' }, {
    description: 'Compact GaN wall charger capable of fast-charging a 16" MacBook Pro and smartphone simultaneously.',
    dealActive: true,
    dealLabel: '21% Off',
    createdAt: '2026-12-07T07:00:00Z',
  }),

  // HOME & KITCHEN (2)
  makeProduct('prod-kit-1', 'Barista Dual-Boiler Espresso Machine', 'Home & Kitchen', 'Coffee & Espresso', 'Breville', 74990, 64990, 7, 54, 186, 4.9, 63, [IMG.heroHome, IMG.kitchen], { Pressure: '15-Bar Italian Pump (9-Bar PID)', Grinder: 'Integrated Conical Burr', Portafilter: '58mm Commercial Stainless', SteamWand: 'Microfoam Articulating Wand' }, {
    description: 'Brushed stainless steel espresso station with PID temperature stability and low-pressure pre-infusion.',
    warranty: '2 Years Official India Warranty',
    featured: true,
    dealActive: true,
    dealLabel: '₹10,000 Off',
    lowStockLimit: 8,
    createdAt: '2026-10-28T09:00:00Z',
  }),
  makeProduct('prod-kit-2', 'Stagg EKG Electric Pour-Over Kettle', 'Home & Kitchen', 'Kettles', 'Fellow', 16999, 14499, 26, 91, 148, 4.8, 79, [IMG.heroHome, IMG.kitchen], { Capacity: '0.9 Liters', TempControl: '40°C – 100°C Variable PID', Body: '304 Stainless Steel Matte', Features: '60-Min Hold + Brew Stopwatch' }, {
    description: 'Precision gooseneck electric kettle balanced for slow, controlled pour-over coffee extraction.',
    createdAt: '2026-12-06T12:00:00Z',
  }),
];

export const SEED_BANNERS: Banner[] = [
  {
    id: 'banner-1',
    title: 'Flagship Devices, Engineered for Clarity',
    subtitle: 'Save up to ₹20,000 on Pixel 9 Pro, MacBook Air M4, and studio acoustics with next-day metro delivery.',
    ctaText: 'Shop Tech Deals',
    ctaLink: '/products?category=Electronics',
    image: IMG.heroTech,
    active: true,
    displayOrder: 1,
    scheduleEnd: '2026-12-31',
  },
  {
    id: 'banner-2',
    title: 'Quiet Luxury for Home & Kitchen',
    subtitle: 'Barista-grade espresso machines, HEPA-13 air purifiers, and precision kettles crafted for daily rituals.',
    ctaText: 'Explore Home & Living',
    ctaLink: '/products?category=Home+%26+Kitchen',
    image: IMG.heroHome,
    active: true,
    displayOrder: 2,
    scheduleEnd: '2026-12-31',
  },
  {
    id: 'banner-3',
    title: 'Workstation Essentials Collection',
    subtitle: 'CNC aluminum keyboards, OLED creator laptops, and GaN power delivery built for deep focus.',
    ctaText: 'Browse Workstations',
    ctaLink: '/products?category=Laptops',
    image: IMG.studioLaptop,
    active: true,
    displayOrder: 3,
    scheduleEnd: '2026-12-31',
  },
  {
    id: 'banner-4',
    title: 'Minimalist Apparel & Botanical Skincare',
    subtitle: 'Extra-fine merino knitwear, court leather sneakers, and clinical Vitamin C serums.',
    ctaText: 'View Lifestyle',
    ctaLink: '/products?category=Fashion',
    image: IMG.studioFashion,
    active: true,
    displayOrder: 4,
    scheduleEnd: '2026-12-31',
  },
];

export const SEED_COUPONS: Coupon[] = [
  { code: 'WELCOME10', description: '10% off up to ₹2,500 on orders above ₹1,999', discountType: 'percent', discountValue: 10, minOrderAmount: 1999, maxDiscount: 2500, active: true },
  { code: 'TECH1500', description: 'Flat ₹1,500 off on orders above ₹25,000', discountType: 'flat', discountValue: 1500, minOrderAmount: 25000, active: true },
  { code: 'FESTIVE20', description: '20% off up to ₹4,000 on orders above ₹9,999', discountType: 'percent', discountValue: 20, minOrderAmount: 9999, maxDiscount: 4000, active: true },
  { code: 'FREESHIP', description: 'Flat ₹149 off delivery on any order above ₹499', discountType: 'flat', discountValue: 149, minOrderAmount: 499, active: true },
  { code: 'PRIME500', description: 'Flat ₹500 off on orders above ₹4,999', discountType: 'flat', discountValue: 500, minOrderAmount: 4999, active: true },
];

export const SEED_CUSTOMERS: UserProfile[] = [
  {
    uid: 'cust-aarav',
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta@example.in',
    mobile: '+91 98201 44210',
    dateOfBirth: '1994-05-14',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-1', label: 'Home', recipientName: 'Aarav Mehta', phone: '+91 98201 44210', line1: '402 Sea Breeze Apartments, Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-09-12T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    uid: 'cust-diya',
    fullName: 'Diya Nair',
    email: 'diya.nair@example.in',
    mobile: '+91 98450 88321',
    dateOfBirth: '1997-08-22',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-2', label: 'Work', recipientName: 'Diya Nair', phone: '+91 98450 88321', line1: '18 Indiranagar 100ft Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560038', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-09-18T11:30:00Z',
    updatedAt: '2026-12-02T11:30:00Z',
  },
  {
    uid: 'cust-rohan',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.d@example.in',
    mobile: '+91 97654 11902',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-3', label: 'Home', recipientName: 'Rohan Deshmukh', phone: '+91 97654 11902', line1: '12 Koregaon Park Lane 5', city: 'Pune', state: 'Maharashtra', pincode: '411001', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-10-02T09:15:00Z',
    updatedAt: '2026-12-03T09:15:00Z',
  },
  {
    uid: 'cust-ananya',
    fullName: 'Ananya Iyer',
    email: 'ananya.iyer@example.in',
    mobile: '+91 98400 32145',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-4', label: 'Home', recipientName: 'Ananya Iyer', phone: '+91 98400 32145', line1: '24 Boat Club Road, RA Puram', city: 'Chennai', state: 'Tamil Nadu', pincode: '600028', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-10-10T14:00:00Z',
    updatedAt: '2026-12-04T14:00:00Z',
  },
  {
    uid: 'cust-kabir',
    fullName: 'Kabir Malhotra',
    email: 'kabir.m@example.in',
    mobile: '+91 98111 67094',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-5', label: 'Home', recipientName: 'Kabir Malhotra', phone: '+91 98111 67094', line1: 'B-44 Defence Colony', city: 'New Delhi', state: 'Delhi', pincode: '110024', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-10-15T16:20:00Z',
    updatedAt: '2026-12-05T16:20:00Z',
  },
  {
    uid: 'cust-meera',
    fullName: 'Meera Joshi',
    email: 'meera.joshi@example.in',
    mobile: '+91 99240 55123',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-6', label: 'Home', recipientName: 'Meera Joshi', phone: '+91 99240 55123', line1: '7 Gulmohar Park, Satellite', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-10-22T08:40:00Z',
    updatedAt: '2026-12-05T08:40:00Z',
  },
  {
    uid: 'cust-vikram',
    fullName: 'Vikram Reddy',
    email: 'vikram.reddy@example.in',
    mobile: '+91 98490 77812',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-7', label: 'Work', recipientName: 'Vikram Reddy', phone: '+91 98490 77812', line1: 'Plot 88 Jubilee Hills Road 36', city: 'Hyderabad', state: 'Telangana', pincode: '500033', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-11-01T12:10:00Z',
    updatedAt: '2026-12-06T12:10:00Z',
  },
  {
    uid: 'cust-sanya',
    fullName: 'Sanya Kapoor',
    email: 'sanya.kapoor@example.in',
    mobile: '+91 98301 99450',
    role: 'customer',
    emailVerified: true,
    addresses: [{ id: 'addr-8', label: 'Home', recipientName: 'Sanya Kapoor', phone: '+91 98301 99450', line1: '19 Ballygunge Circular Road', city: 'Kolkata', state: 'West Bengal', pincode: '700019', isDefault: true }],
    preferences: DEFAULT_CUSTOMER_PREFERENCES,
    createdAt: '2026-11-09T17:00:00Z',
    updatedAt: '2026-12-07T17:00:00Z',
  },
];

export const SEED_STAFF: StaffMember[] = [
  { uid: 'staff-demo-manager', name: 'ShopEase Product Manager', email: 'staff@shopease.demo', role: 'Admin', active: true, department: 'Executive & Catalog', themePreference: 'light', createdAt: '2026-09-01T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' },
  { uid: 'staff-priya', name: 'Priya Sharma', email: 'priya.catalog@shopease.demo', role: 'Product Manager', active: true, department: 'Merchandising', themePreference: 'light', createdAt: '2026-09-10T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' },
  { uid: 'staff-arjun', name: 'Arjun Verma', email: 'arjun.orders@shopease.demo', role: 'Order Manager', active: true, department: 'Fulfillment', themePreference: 'light', createdAt: '2026-09-12T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' },
  { uid: 'staff-neha', name: 'Neha Kulkarni', email: 'neha.support@shopease.demo', role: 'Support Staff', active: true, department: 'Customer Care', themePreference: 'light', createdAt: '2026-09-14T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' },
  { uid: 'staff-kiran', name: 'Kiran Rao', email: 'kiran.delivery@shopease.demo', role: 'Delivery Staff', active: true, department: 'Last-Mile Logistics', themePreference: 'light', createdAt: '2026-09-15T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' },
];

const orderSpecs: Array<{
  id: string;
  custIdx: number;
  prodIndices: number[];
  status: Order['status'];
  daysAgo: number;
}> = [
  { id: 'ORD-2026-1001', custIdx: 0, prodIndices: [0], status: 'Delivered', daysAgo: 18 },
  { id: 'ORD-2026-1002', custIdx: 1, prodIndices: [4, 27], status: 'Delivered', daysAgo: 15 },
  { id: 'ORD-2026-1003', custIdx: 2, prodIndices: [8], status: 'Delivered', daysAgo: 12 },
  { id: 'ORD-2026-1004', custIdx: 3, prodIndices: [18, 19], status: 'Delivered', daysAgo: 10 },
  { id: 'ORD-2026-1005', custIdx: 4, prodIndices: [15], status: 'Delivered', daysAgo: 9 },
  { id: 'ORD-2026-1006', custIdx: 5, prodIndices: [30], status: 'Out for Delivery', daysAgo: 4 },
  { id: 'ORD-2026-1007', custIdx: 6, prodIndices: [1, 28], status: 'Shipped', daysAgo: 3 },
  { id: 'ORD-2026-1008', custIdx: 7, prodIndices: [12, 13], status: 'Shipped', daysAgo: 3 },
  { id: 'ORD-2026-1009', custIdx: 0, prodIndices: [27], status: 'Out for Delivery', daysAgo: 2 },
  { id: 'ORD-2026-1010', custIdx: 1, prodIndices: [21, 23], status: 'Processing', daysAgo: 2 },
  { id: 'ORD-2026-1011', custIdx: 2, prodIndices: [5], status: 'Processing', daysAgo: 1 },
  { id: 'ORD-2026-1012', custIdx: 3, prodIndices: [9, 29], status: 'Confirmed', daysAgo: 1 },
  { id: 'ORD-2026-1013', custIdx: 4, prodIndices: [2], status: 'Confirmed', daysAgo: 0 },
  { id: 'ORD-2026-1014', custIdx: 5, prodIndices: [24], status: 'Delivered', daysAgo: 14 },
  { id: 'ORD-2026-1015', custIdx: 6, prodIndices: [16], status: 'Cancelled', daysAgo: 7 },
];

const STAGES: Order['status'][] = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export const SEED_ORDERS: Order[] = orderSpecs.map((spec, idx) => {
  const cust = SEED_CUSTOMERS[spec.custIdx];
  const items = spec.prodIndices.map((pIdx) => {
    const p = SEED_PRODUCTS[pIdx];
    return { productId: p.id, name: p.name, brand: p.brand, image: p.images[0], price: p.sellingPrice, quantity: 1 };
  });
  const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
  const deliveryCharge = subtotal >= 999 ? 0 : 99;
  const discount = idx % 3 === 0 && subtotal > 5000 ? 500 : 0;
  const created = new Date(Date.UTC(2026, 11, Math.max(1, 8 - spec.daysAgo), 10, 15, 0)).toISOString();
  const updated = new Date(Date.UTC(2026, 11, 8, 9, 0, 0)).toISOString();
  return {
    id: spec.id,
    userId: cust.uid,
    customerName: cust.fullName,
    customerEmail: cust.email,
    items,
    subtotal,
    discount,
    deliveryCharge,
    total: subtotal - discount + deliveryCharge,
    couponCode: discount > 0 ? 'PRIME500' : '',
    shippingAddress: cust.addresses[0],
    paymentMethod: idx % 4 === 0 ? 'Cash on Delivery (Demo)' : 'UPI Instant (Demo)',
    paymentStatus: spec.status === 'Cancelled' ? 'Refunded' : idx % 4 === 0 ? 'Cash on Delivery' : 'Demo Paid',
    status: spec.status,
    trackingNumber: `SE-TRK-${880100 + idx}`,
    assignedDeliveryStaff: 'Kiran Rao',
    expectedDelivery: spec.status === 'Delivered' ? 'Delivered' : '2026-12-11',
    createdAt: created,
    updatedAt: updated,
  };
});

export const SEED_TRACKING: TrackingRecord[] = SEED_ORDERS.map((order) => {
  if (order.status === 'Cancelled') {
    return {
      orderId: order.id,
      userId: order.userId,
      trackingNumber: order.trackingNumber,
      currentStage: 'Cancelled',
      expectedDelivery: 'Cancelled',
      events: [
        { stage: 'Confirmed', note: 'Order confirmed at ShopEase Mumbai Hub.', location: 'Mumbai Fulfillment Center', timestamp: order.createdAt, updatedBy: 'System' },
        { stage: 'Cancelled', note: 'Cancelled at customer request prior to dispatch.', location: 'Mumbai Fulfillment Center', timestamp: order.updatedAt, updatedBy: 'Arjun Verma' },
      ],
      updatedAt: order.updatedAt,
    };
  }
  const stageIdx = Math.max(0, STAGES.indexOf(order.status));
  const events = STAGES.slice(0, stageIdx + 1).map((stage, i) => ({
    stage,
    note:
      stage === 'Confirmed'
        ? 'Order received and verified.'
        : stage === 'Processing'
        ? 'Packed and quality-checked at fulfillment hub.'
        : stage === 'Shipped'
        ? 'Dispatched via ShopEase Express Air Linehaul.'
        : stage === 'Out for Delivery'
        ? `Assigned to delivery partner ${order.assignedDeliveryStaff || 'Kiran Rao'}.`
        : 'Delivered and signed by recipient.',
    location: i < 2 ? 'Bhiwandi Regional Hub' : i === 2 ? 'Transit Hub' : order.shippingAddress.city,
    timestamp: new Date(Date.parse(order.createdAt) + i * 18 * 3600 * 1000).toISOString(),
    updatedBy: i < 2 ? 'Arjun Verma' : 'Kiran Rao',
  }));
  return {
    orderId: order.id,
    userId: order.userId,
    trackingNumber: order.trackingNumber,
    currentStage: order.status,
    expectedDelivery: order.expectedDelivery,
    events,
    updatedAt: order.updatedAt,
  };
});

export const SEED_REVIEWS: Review[] = [
  { id: 'rev-1', productId: 'prod-mob-1', userId: 'cust-aarav', userName: 'Aarav Mehta', rating: 5, title: 'Best-in-class telephoto & clean software', comment: 'The titanium frame feels rock-solid and the 5x optical zoom outperforms dedicated pocket cameras in daylight.', verifiedPurchase: true, createdAt: '2026-11-28T10:00:00Z' },
  { id: 'rev-2', productId: 'prod-lap-1', userId: 'cust-diya', userName: 'Diya Nair', rating: 5, title: 'Silent, cold, and lasts two workdays', comment: 'Compiles TypeScript and handles Figma canvases effortlessly without ever warming up.', verifiedPurchase: true, createdAt: '2026-11-25T14:30:00Z' },
  { id: 'rev-3', productId: 'prod-elc-1', userId: 'cust-rohan', userName: 'Rohan Deshmukh', rating: 5, title: 'Flight noise vanishes completely', comment: 'Wore these on a 9-hour flight and barely heard cabin hum. Multipoint switch between laptop and phone is instant.', verifiedPurchase: true, createdAt: '2026-11-29T09:15:00Z' },
  { id: 'rev-4', productId: 'prod-bty-1', userId: 'cust-ananya', userName: 'Ananya Iyer', rating: 5, title: 'Noticeable clarity in 3 weeks', comment: 'Absorbs cleanly without stickiness under sunscreen and the amber dropper keeps it fresh.', verifiedPurchase: true, createdAt: '2026-12-01T11:20:00Z' },
  { id: 'rev-5', productId: 'prod-app-1', userId: 'cust-kabir', userName: 'Kabir Malhotra', rating: 5, title: 'Essential for Delhi winters', comment: 'Dropped bedroom PM2.5 from 240 to 14 within 25 minutes on Auto mode.', verifiedPurchase: true, createdAt: '2026-12-02T16:40:00Z' },
  { id: 'rev-6', productId: 'prod-kit-1', userId: 'cust-meera', userName: 'Meera Joshi', rating: 5, title: 'Cafe-grade crema at home', comment: 'PID stability makes pulling consistent double shots effortless right from day one.', verifiedPurchase: true, createdAt: '2026-12-04T08:05:00Z' },
  { id: 'rev-7', productId: 'prod-acc-1', userId: 'cust-diya', userName: 'Diya Nair', rating: 5, title: 'Thocky typing perfection', comment: 'Solid CNC aluminum chassis with zero ping. VIA key remapping took two minutes.', verifiedPurchase: true, createdAt: '2026-11-30T18:00:00Z' },
  { id: 'rev-8', productId: 'prod-fas-2', userId: 'cust-sanya', userName: 'Sanya Kapoor', rating: 4, title: 'Clean silhouette and soft leather', comment: 'Zero break-in blisters. Looks crisp with relaxed trousers and denim alike.', verifiedPurchase: true, createdAt: '2026-12-03T13:10:00Z' },
  { id: 'rev-9', productId: 'prod-bok-2', userId: 'cust-vikram', userName: 'Vikram Reddy', rating: 5, title: 'Every backend engineer needs this', comment: 'Clear breakdown of replication, partitioning, and stream processing.', verifiedPurchase: true, createdAt: '2026-11-21T19:00:00Z' },
  { id: 'rev-10', productId: 'prod-mob-3', userId: 'cust-kabir', userName: 'Kabir Malhotra', rating: 4, title: 'Two-day battery powerhouse', comment: 'Charges from 10% to 100% in under 35 minutes and stays cool while gaming.', verifiedPurchase: false, createdAt: '2026-12-05T15:00:00Z' },
];

export const SEED_WISHLISTS: WishlistItem[] = [
  { id: 'wish-1', userId: 'cust-aarav', productId: 'prod-lap-1', createdAt: '2026-12-01T10:00:00Z' },
  { id: 'wish-2', userId: 'cust-aarav', productId: 'prod-kit-1', createdAt: '2026-12-02T10:00:00Z' },
  { id: 'wish-3', userId: 'cust-diya', productId: 'prod-elc-1', createdAt: '2026-12-02T11:00:00Z' },
  { id: 'wish-4', userId: 'cust-rohan', productId: 'prod-mob-1', createdAt: '2026-12-03T09:00:00Z' },
  { id: 'wish-5', userId: 'cust-ananya', productId: 'prod-fas-1', createdAt: '2026-12-04T12:00:00Z' },
  { id: 'wish-6', userId: 'cust-kabir', productId: 'prod-acc-2', createdAt: '2026-12-05T14:00:00Z' },
  { id: 'wish-7', userId: 'cust-meera', productId: 'prod-kit-2', createdAt: '2026-12-06T10:00:00Z' },
  { id: 'wish-8', userId: 'cust-sanya', productId: 'prod-bty-2', createdAt: '2026-12-07T16:00:00Z' },
];

export const SEED_RETURNS: ReturnRequest[] = [
  { id: 'RET-301', userId: 'cust-rohan', customerName: 'Rohan Deshmukh', orderId: 'ORD-2026-1003', productId: 'prod-elc-1', productName: 'WH-1000XM6 Studio ANC Headphones', type: 'Replacement', reason: 'Outer carry case zipper caught fabric thread on arrival.', status: 'Approved', refundStatus: 'Replacement unit queued', assignedTo: 'Neha Kulkarni', staffResponse: 'Replacement approved. Courier pickup scheduled for tomorrow morning.', createdAt: '2026-12-03T10:00:00Z', updatedAt: '2026-12-04T11:00:00Z' },
  { id: 'RET-302', userId: 'cust-ananya', customerName: 'Ananya Iyer', orderId: 'ORD-2026-1004', productId: 'prod-bty-2', productName: 'Ceramide Barrier Repair Cream', type: 'Return', reason: 'Ordered duplicate jar by mistake.', status: 'Pickup Scheduled', refundStatus: 'Simulated refund on pickup verification', assignedTo: 'Neha Kulkarni', staffResponse: 'Pickup scheduled with BlueDart partner.', createdAt: '2026-12-04T15:00:00Z', updatedAt: '2026-12-05T09:30:00Z' },
  { id: 'RET-303', userId: 'cust-kabir', customerName: 'Kabir Malhotra', orderId: 'ORD-2026-1005', productId: 'prod-app-1', productName: 'PureCool HEPA-13 Air Purifier', type: 'Replacement', reason: 'Remote magnet clasp loose.', status: 'Pending', refundStatus: 'Under review', assignedTo: 'Neha Kulkarni', staffResponse: '', createdAt: '2026-12-06T12:00:00Z', updatedAt: '2026-12-06T12:00:00Z' },
  { id: 'RET-304', userId: 'cust-meera', customerName: 'Meera Joshi', orderId: 'ORD-2026-1014', productId: 'prod-spt-1', productName: 'CarbonPlate Pro Marathon Shoes', type: 'Replacement', reason: 'Size exchange from UK 6 to UK 7.', status: 'Completed', refundStatus: 'Exchange delivered', assignedTo: 'Neha Kulkarni', staffResponse: 'New UK 7 pair delivered and verified.', createdAt: '2026-11-29T08:00:00Z', updatedAt: '2026-12-02T17:00:00Z' },
  { id: 'RET-305', userId: 'cust-diya', customerName: 'Diya Nair', orderId: 'ORD-2026-1002', productId: 'prod-acc-1', productName: 'Keychron Q1 Pro Wireless Mechanical Keyboard', type: 'Return', reason: 'Preferred tactile brown switches instead.', status: 'Rejected', refundStatus: 'Window closed after custom keycap modification', assignedTo: 'Neha Kulkarni', staffResponse: 'Product was modified beyond standard return policy; spare switch pack offered at 30% discount.', createdAt: '2026-11-30T11:00:00Z', updatedAt: '2026-12-01T14:00:00Z' },
];

export const SEED_COMPLAINTS: Complaint[] = [
  { id: 'CMP-501', userId: 'cust-aarav', customerName: 'Aarav Mehta', orderId: 'ORD-2026-1009', subject: 'Delivery slot reschedule request', description: 'Need evening delivery after 6 PM for my Bandra address.', attachments: [], status: 'In Review', assignedTo: 'Neha Kulkarni', staffResponse: 'Coordinating evening slot with delivery partner Kiran Rao.', internalNotes: 'Priority customer — confirm slot via SMS.', createdAt: '2026-12-06T09:00:00Z', updatedAt: '2026-12-07T10:00:00Z' },
  { id: 'CMP-502', userId: 'cust-vikram', customerName: 'Vikram Reddy', orderId: 'ORD-2026-1007', subject: 'GST invoice company name update', description: 'Please update billing entity name to Reddy Systems Pvt Ltd on invoice.', attachments: [], status: 'Resolved', assignedTo: 'Neha Kulkarni', staffResponse: 'Revised GST invoice uploaded and emailed.', internalNotes: 'Verified GSTIN in portal.', createdAt: '2026-12-05T11:30:00Z', updatedAt: '2026-12-06T16:00:00Z' },
  { id: 'CMP-503', userId: 'cust-sanya', customerName: 'Sanya Kapoor', orderId: 'ORD-2026-1008', subject: 'Packaging outer seal slightly scuffed', description: 'Outer shipping carton corner scuffed in transit, awaiting verification.', attachments: [IMG.studioFashion], status: 'Open', assignedTo: 'Neha Kulkarni', staffResponse: '', internalNotes: 'Inspect courier transit log.', createdAt: '2026-12-07T08:15:00Z', updatedAt: '2026-12-07T08:15:00Z' },
  { id: 'CMP-504', userId: 'cust-kabir', customerName: 'Kabir Malhotra', orderId: 'ORD-2026-1005', subject: 'HEPA filter replacement availability', description: 'When will genuine replacement HEPA-13 cartridges be restocked?', attachments: [], status: 'Resolved', assignedTo: 'Priya Sharma', staffResponse: 'Fresh stock arrives December 12; restock alert enabled on your account.', internalNotes: 'PO #8841 inbound.', createdAt: '2026-12-02T14:00:00Z', updatedAt: '2026-12-03T12:00:00Z' },
  { id: 'CMP-505', userId: 'cust-rohan', customerName: 'Rohan Deshmukh', orderId: 'ORD-2026-1011', subject: 'Coupon TECH1500 eligibility clarification', description: 'Wanted to confirm whether TECH1500 stacks with bank offers.', attachments: [], status: 'Open', assignedTo: '', staffResponse: '', internalNotes: '', createdAt: '2026-12-07T17:45:00Z', updatedAt: '2026-12-07T17:45:00Z' },
];

export const SEED_RECOMMENDATIONS: Recommendation[] = [
  { id: 'rec-1', productId: 'prod-kit-2', reason: 'Pairs with precision coffee gear & morning routines', score: 98, segment: 'Design-Minded Home' },
  { id: 'rec-2', productId: 'prod-acc-1', reason: 'Top productivity upgrade for remote builders', score: 96, segment: 'Workstation Pro' },
  { id: 'rec-3', productId: 'prod-bok-2', reason: 'Highly rated by engineering & tech readers', score: 94, segment: 'Tech Library' },
  { id: 'rec-4', productId: 'prod-spt-2', reason: 'Sustainable cork recovery essential', score: 91, segment: 'Wellness & Recovery' },
  { id: 'rec-5', productId: 'prod-elc-3', reason: 'Balanced portable studio tablet', score: 89, segment: 'Creative Mobility' },
  { id: 'rec-6', productId: 'prod-app-2', reason: 'Automated daily floor care favorite', score: 87, segment: 'Smart Home' },
];

export const SEED_INVENTORY_LOGS: InventoryLog[] = SEED_PRODUCTS.map((p, idx) => ({
  id: `inv-${idx + 1}`,
  productId: p.id,
  productName: p.name,
  change: p.stockQuantity,
  previousStock: 0,
  newStock: p.stockQuantity,
  reason: 'Initial catalog warehouse intake',
  actorName: 'ShopEase Product Manager',
  createdAt: p.createdAt,
}));

export const SEED_RECENTLY_VIEWED: RecentlyViewedRecord[] = [
  {
    userId: 'guest-default',
    productIds: ['prod-mob-1', 'prod-lap-1', 'prod-kit-1', 'prod-elc-1'],
    updatedAt: '2026-12-08T08:00:00Z',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  { id: 'notif-1', userId: 'cust-aarav', title: 'Out for Delivery', message: 'Order ORD-2026-1009 is out for delivery in Mumbai today.', read: false, link: '/track', createdAt: '2026-12-08T07:30:00Z' },
  { id: 'notif-2', userId: 'cust-aarav', title: 'Festive Price Drop', message: 'Pixel 9 Pro Titanium is now ₹15,000 off for a limited time.', read: true, link: '/products/prod-mob-1', createdAt: '2026-12-07T09:00:00Z' },
];

export const SEED_HOMEPAGE_SETTINGS: HomepageSettings = {
  id: 'global',
  storeName: 'ShopEase',
  announcement: 'Free metro delivery on orders above ₹999 · Use WELCOME10 for 10% off',
  freeDeliveryThreshold: 999,
  deliveryFee: 99,
  sections: DEFAULT_HOMEPAGE_SECTIONS,
  updatedAt: '2026-12-08T08:00:00Z',
};

export const SEED_STAFF_ACTIVITY: StaffActivity[] = [
  { id: 'act-1', staffId: 'staff-demo-manager', staffName: 'ShopEase Product Manager', action: 'Initialized ShopEase Catalog', targetType: 'Catalog', details: 'Seeded 32 verified products across 10 categories.', createdAt: '2026-12-08T08:00:00Z' },
  { id: 'act-2', staffId: 'staff-arjun', staffName: 'Arjun Verma', action: 'Updated Order Dispatch', targetType: 'Order', details: 'Marked ORD-2026-1006 as Out for Delivery with tracking SE-TRK-880105.', createdAt: '2026-12-08T07:45:00Z' },
  { id: 'act-3', staffId: 'staff-neha', staffName: 'Neha Kulkarni', action: 'Approved Replacement Request', targetType: 'Return', details: 'Approved RET-301 for Rohan Deshmukh.', createdAt: '2026-12-07T16:15:00Z' },
];
