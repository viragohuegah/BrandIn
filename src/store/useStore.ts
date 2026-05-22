import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Shop, Product, Catalog, MarketingAsset } from '../types';

interface AppState {
  user: any | null;
  shop: Shop | null;
  shops: Shop[];
  products: Product[];
  catalogs: Catalog[];
  marketingAssets: MarketingAsset[];
  isLoading: boolean;
  language: 'en' | 'id';
  
  setUser: (user: any) => void;
  setShop: (shop: Shop | null) => void;
  setShops: (shops: Shop[]) => void;
  setProducts: (products: Product[]) => void;
  setCatalogs: (catalogs: Catalog[]) => void;
  setMarketingAssets: (assets: MarketingAsset[]) => void;
  setLoading: (loading: boolean) => void;
  setLanguage: (lang: 'en' | 'id') => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      shop: null,
      shops: [],
      products: [],
      catalogs: [],
      marketingAssets: [],
      isLoading: true,
      language: 'en',
      
      setUser: (user) => set({ user }),
      setShop: (shop) => set({ shop }),
      setShops: (shops) => set({ shops }),
      setProducts: (products) => set({ products }),
      setCatalogs: (catalogs) => set({ catalogs }),
      setMarketingAssets: (marketingAssets) => set({ marketingAssets }),
      setLoading: (loading) => set({ isLoading: loading }),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'design-in-storage',
      // Only persist products, shop, and catalogs, not the user object which is managed by Auth
      // or the loading state
      partialize: (state) => ({ 
        shop: state.shop, 
        shops: state.shops,
        products: state.products, 
        catalogs: state.catalogs,
        marketingAssets: state.marketingAssets,
        language: state.language
      }),
    }
  )
);
