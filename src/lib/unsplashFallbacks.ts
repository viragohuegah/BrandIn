// A curated collection of highly aesthetic, premium Unsplash photos
// to serve as robust, contextual fallbacks if the Gemini API quota is exceeded or the user is on a Free Tier.

interface FallbackPair {
  keywords: string[];
  url: string;
}

const FALLBACK_PRODUCT_IMAGES: FallbackPair[] = [
  // COFFEE & DRINKS
  {
    keywords: ["kopi", "coffee", "espresso", "latte", "cappuccino", "macchiato", "cafe", "americano"],
    url: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80" // Premium latte art
  },
  {
    keywords: ["teh", "tea", "matcha", "boba", "bubble", "juice", "jus", "alpukat", "drink", "minuman", "mocktail", "cocktail", "es "],
    url: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80" // Colorful iced refreshments
  },
  // FOOD / CULINARY
  {
    keywords: ["ayam", "ramen", "nasi", "mie", "sate", "pecel", "lele", "goreng", "suwir", "bakso", "soto", "rendang", "gulai", "daging", "beef", "chicken", "meat", "kuliner", "makanan"],
    url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80" // Appetizing gourmet dish bowl
  },
  {
    keywords: ["burger", "pizza", "kentang", "fries", "steak", "pasta", "spaghetti", "hotdog", "western"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" // Premium burger
  },
  {
    keywords: ["roti", "bread", "pastry", "croissant", "cake", "kue", "donut", "donat", "cupcake", "dessert", "manis", "biscuit", "cookie"],
    url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80" // Fresh bakery artisan bread
  },
  // FASHION & RETAIL
  {
    keywords: ["baju", "kaos", "tshirt", "kemeja", "shirt", "jaket", "jacket", "hoodie", "sweater", "pakaian", "busana", "fashion", "boutique", "butik", "hijab", "gamis", "dress", "rok", "jeans", "celana"],
    url: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80" // Elegant apparel hangers aesthetic
  },
  {
    keywords: ["sepatu", "shoes", "sneakers", "sandal", "heels", "boot", "alas kaki"],
    url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80" // Premium footwear
  },
  {
    keywords: ["tas", "bag", "backpack", "handbag", "purse", "dompet"],
    url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80" // Luxury handbag
  },
  // FLOWERS & FLORIST
  {
    keywords: ["bunga", "flower", "florist", "mawar", "rose", "bouquet", "buket", "tanaman", "plant", "garden"],
    url: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80" // Gorgeous flowers bouquet
  },
  // COSMETICS / BEAUTY
  {
    keywords: ["makeup", "skincare", "lipstik", "lipstick", "serum", "cream", "parfum", "perfume", "beauty", "cantik", "cosmetics"],
    url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80" // Beauty & skincare aesthetic products
  },
  // GENERAL FALLBACKS
  {
    keywords: ["minimalist", "modern", "clean", "aesthetic"],
    url: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=600&q=80" // Beautiful aesthetic sky/sunset scene
  }
];

const FALLBACK_CATALOG_COVERS: FallbackPair[] = [
  {
    keywords: ["warung", "resto", "makanan", "food", "restaurant", "cafe", "coffee", "kopi", "culinary", "kuliner", "lele", "ayam", "indonesia"],
    url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80" // Warm aesthetic food overhead table scene
  },
  {
    keywords: ["fashion", "pakaian", "baju", "butik", "boutique", "hijab", "gamis", "clothes", "style", "shop"],
    url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80" // Cozy boutique store interior styling
  },
  {
    keywords: ["bunga", "florist", "flower", "tanaman", "garden", "decor"],
    url: "https://images.unsplash.com/photo-1487070183336-b8a259c0af5f?auto=format&fit=crop&w=1200&q=80" // Premium flowers aesthetic background
  },
  {
    keywords: ["beauty", "cosmetics", "skincare", "parfum", "makeup"],
    url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80" // Elegant beauty products cosmetic concept
  },
  {
    keywords: ["modern", "minimalist", "swiss", "bauhaus", "cyberpunk", "futuristic", "catalog"],
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80" // Neutral, minimalist aesthetic marble pattern
  }
];

export function getFallbackProductImage(productName: string, category: string): string {
  const normalizedProduct = (productName || "").toLowerCase();
  const normalizedCategory = (category || "").toLowerCase();
  
  // Try searching product name keywords
  for (const pair of FALLBACK_PRODUCT_IMAGES) {
    if (pair.keywords.some(kw => normalizedProduct.includes(kw))) {
      return pair.url;
    }
  }

  // Try searching category keywords
  for (const pair of FALLBACK_PRODUCT_IMAGES) {
    if (pair.keywords.some(kw => normalizedCategory.includes(kw))) {
      return pair.url;
    }
  }

  // General random seed fallback with nice default
  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";
}

export function getFallbackCatalogCover(shopName: string, category: string): string {
  const normalizedShop = (shopName || "").toLowerCase();
  const normalizedCategory = (category || "").toLowerCase();

  for (const pair of FALLBACK_CATALOG_COVERS) {
    if (pair.keywords.some(kw => normalizedShop.includes(kw) || normalizedCategory.includes(kw))) {
      return pair.url;
    }
  }

  return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80";
}

export function generateFallbackLogoCanvas(shopName: string, category: string): string {
  if (typeof document === 'undefined') return '';
  
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  // Background gradient: premium sleek gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(1, '#F3F4F6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  
  // Draw helper shapes/graphics depending on category or first letter
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  const cat = (category || '').toLowerCase();
  
  ctx.save();
  ctx.translate(256, 210); // Center of icon
  
  if (cat.includes('coffee') || cat.includes('cafe') || cat.includes('kopi') || cat.includes('minuman') || cat.includes('teh')) {
    // Elegant Coffee Cup icon
    ctx.beginPath();
    ctx.arc(0, 15, 55, 0, Math.PI); // cup body
    ctx.lineTo(55, -20);
    ctx.lineTo(-55, -20);
    ctx.closePath();
    ctx.stroke();
    // handle
    ctx.beginPath();
    ctx.arc(55, -3, 25, -Math.PI/2, Math.PI/2);
    ctx.stroke();
    // steam
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-15, -40); ctx.quadraticCurveTo(-20, -55, -10, -70);
    ctx.moveTo(15, -40); ctx.quadraticCurveTo(10, -55, 20, -70);
    ctx.stroke();
  } else if (cat.includes('food') || cat.includes('restaurant') || cat.includes('culinary') || cat.includes('warung') || cat.includes('din') || cat.includes('makan') || cat.includes('resto')) {
    // Elegant fork/spoon or Chef's hat style outline
    ctx.beginPath();
    ctx.arc(0, 20, 60, Math.PI, 0, false);
    ctx.lineTo(25, 45);
    ctx.lineTo(-25, 45);
    ctx.closePath();
    ctx.stroke();
    
    // Fork tines inside circular badge or similar
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-12, -25); ctx.lineTo(-12, 5);
    ctx.moveTo(12, -25); ctx.lineTo(12, 5);
    ctx.moveTo(0, -35); ctx.lineTo(0, 5);
    ctx.stroke();
  } else if (cat.includes('flower') || cat.includes('florist') || cat.includes('garden') || cat.includes('bunga')) {
    // Minimalist Flower
    ctx.fillStyle = '#111827';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -40, 18, 35, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (cat.includes('boutique') || cat.includes('clothes') || cat.includes('clothing') || cat.includes('fashion') || cat.includes('butik') || cat.includes('baju')) {
    // Minimal hanger
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.bezierCurveTo(25, -60, 25, -25, 0, -25);
    ctx.bezierCurveTo(-15, -25, -15, -45, 0, -45);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(90, 30);
    ctx.lineTo(-90, 30);
    ctx.closePath();
    ctx.stroke();
  } else {
    // Elegant frame with first letter
    ctx.beginPath();
    ctx.arc(0, 20, 100, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    
    // Draw initial matching typeface
    const initial = (shopName ? shopName.charAt(0) : 'S').toUpperCase();
    ctx.font = 'bold 150px serif';
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initial, 256, 222);
    ctx.save();
    ctx.translate(256, 210);
  }
  
  ctx.restore();
  
  // High design typography for brand name
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const text = (shopName || '').toUpperCase().split('').join(' ');
  ctx.fillText(text, 256, 440);

  // Subtitle category
  ctx.font = '500 12px sans-serif';
  ctx.fillStyle = '#6B7280';
  ctx.textAlign = 'center';
  const subtitle = (category || 'ESTABLISHED BRAND').toUpperCase();
  ctx.fillText(subtitle, 256, 470);
  
  return canvas.toDataURL('image/png');
}
