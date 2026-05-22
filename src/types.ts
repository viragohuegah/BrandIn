export type ShopCategory = 
  | 'Food & Beverage'
  | 'Coffee Shop'
  | 'Fashion'
  | 'Beauty'
  | 'Accessories'
  | 'Electronics'
  | 'Bakery'
  | 'Floral'
  | 'Thrift Store'
  | 'Mixed Store';

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  category: ShopCategory;
  description: string;
  instagram?: string;
  tiktok?: string;
  whatsapp: string;
  website?: string;
  onlineStore?: string;
  country: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  platforms?: string[];
  logoUrl?: string;
  stylePreset?: string;
  openingTime?: string;
  closingTime?: string;
  createdAt: any;
  updatedAt: any;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  price: number;
  description: string;
  imageUrl?: string;
  isBestSeller?: boolean;
  variants?: ProductVariant[];
  tags: string[];
  metadata?: Record<string, any>;
  createdAt: any;
  updatedAt: any;
}

export interface CatalogSection {
  id: string;
  title: string;
  productIds: string[];
}

export interface Catalog {
  id: string;
  shopId: string;
  name: string;
  sections: CatalogSection[];
  style?: string;
  themeMode?: 'light' | 'dark';
  pageSize?: 'A4' | 'A5' | 'Square';
  orientation?: 'Portrait' | 'Landscape';
  productsPerPage?: number;
  coverImageUrl?: string;
  coverTitle?: string;
  coverSubtitle?: string;
  createdAt: any;
  updatedAt: any;
}

export type MarketingType = 
  | 'Instagram Post'
  | 'Story'
  | 'A4 Poster'
  | 'Banner'
  | 'Flyer'
  | 'Marketplace';

export interface DesignElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'badge';
  content?: string;
  src?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotate?: number;
  zIndex: number;
  style: {
    fontSize?: string;
    fontWeight?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    fontFamily?: string;
    backgroundColor?: string;
    borderRadius?: string;
    opacity?: number;
    letterSpacing?: string;
    textTransform?: 'uppercase' | 'none';
    padding?: string;
    border?: string;
    textShadow?: string;
    WebkitTextStroke?: string;
  };
}

export interface DesignLayout {
  backgroundColor: string;
  backgroundImage?: string;
  aspectRatio: string;
  elements: DesignElement[];
  palette: string[];
}

export interface MarketingAsset {
  id: string;
  shopId: string;
  type: MarketingType;
  title: string;
  description: string;
  imageUrl?: string;
  layout?: DesignLayout;
  style: DesignStyle;
  presetId?: string;
  productIds: string[];
  createdAt: any;
}

export type DesignStyle = 
  | 'Minimal Text Menu'
  | 'Editorial Magazine'
  | 'Street Food Poster'
  | 'Luxury Fine Dining'
  | 'Minimalist Light Dining'
  | 'Japanese Izakaya'
  | 'Modern Catalog'
  | 'Retro Warung'
  | 'Classic Bistro'
  | 'Minimalist Nordic'
  | 'Rustic Farmhouse'
  | 'Futuristic Cyberpunk'
  | 'Swiss Bauhaus'
  | 'Tropical Botanical'
  | 'Pop Art Bold'
  | 'Tomoro Modern';
