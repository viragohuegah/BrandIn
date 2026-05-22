import { useStore } from '../store/useStore';
import { getProductSeedsByCategory } from './productSeeds';

export const DEMO_USER = {
  uid: 'demo-user-123',
  email: 'demo@brandin.com',
  displayName: 'Demo Owner',
  emailVerified: true
};

export const DEMO_SHOP_ID = 'demo-shop-kopinusantara';
export const DEMO_CATALOG_ID = 'demo-catalog-kopinusantara';

export const getDemoShop = () => ({
  id: DEMO_SHOP_ID,
  name: 'Kopi Nusantara Artisan',
  category: 'Coffee Shop' as any,
  description: 'Specialty coffee roastery and traditional Indonesian snacks with a modern twist.',
  instagram: 'kopinusantara.artisan',
  tiktok: 'kopinusantara.artisan',
  whatsapp: '81234567890',
  website: 'www.kopinusantara-artisan.com',
  address: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan',
  latitude: -6.223847,
  longitude: 106.809315,
  country: 'Indonesia',
  ownerId: DEMO_USER.uid,
  logoUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=300&q=80',
  platforms: ['GoFood', 'GrabFood', 'WhatsApp'],
  openingTime: '08:00',
  closingTime: '22:00',
  isLocalFallback: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

export const getDemoProducts = () => {
  const seedProducts = getProductSeedsByCategory('Coffee Shop');
  return seedProducts.map((p, ix) => ({
    ...p,
    id: `p-demo-${ix}`,
    shopId: DEMO_SHOP_ID,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));
};

export const getDemoCatalog = () => ({
  id: DEMO_CATALOG_ID,
  shopId: DEMO_SHOP_ID,
  name: 'Menu Rekomendasi Barista',
  description: 'Koleksi minuman kopi artisan pilihan kami untuk menemani hari Anda.',
  style: 'Tomoro Modern',
  coverImageUrl: 'https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=1200&q=80',
  coverTitle: 'Kopi Nusantara',
  coverSubtitle: 'Cita Rasa Kopi Aseli Indonesia & Camilan Pilihan Terbaik',
  theme: {
    primaryColor: '#F27D26', // BrandIn Orange / Warm Coffee color
    layoutType: 'magazine',
    fontFamily: 'Playfair Display',
    heroLayout: 'cinematic',
    showPrice: true,
    cardStyle: 'bordered',
    coverUrl: 'https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=1200&q=80'
  },
  sections: [
    {
      id: 'sec-1',
      title: 'Kopi Unggulan (Barista Signature)',
      description: 'Menu kopi susu andalan yang diracik khusus menggunakan house blend Arabika Toraja dan Flores.',
      productIds: [`p-demo-0`, `p-demo-1`]
    },
    {
      id: 'sec-2',
      title: 'Non-Kopi & Teh Artisan',
      description: 'Alternatif minuman murni bebas kafein tinggi menggunakan bahan alami premium.',
      productIds: [`p-demo-2`, `p-demo-4`]
    },
    {
      id: 'sec-3',
      title: 'Camilan & Pastry Hangat',
      description: 'Pastry panggang segar bergaya Prancis yang sangat serasi dipadukan dengan secangkir latte panas.',
      productIds: [`p-demo-3`]
    }
  ],
  isActive: true,
  viewCount: 42,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

export const getDemoMarketing = () => [
  {
    id: 'm-demo-1',
    shopId: DEMO_SHOP_ID,
    type: 'story' as any,
    title: 'Barista Morning Post',
    description: '☕ Mulai pagi Anda dengan kehangatan Signature Sea Salt Latte kami! Tersedia di GoFood & GrabFood sekarang.',
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
    style: 'Modern Catalog',
    productIds: ['p-demo-0'],
    createdAt: new Date(Date.now() - 3600000).toISOString()
  }
];

export function startDemoHelper() {
  const { setUser, setShop, setShops, setProducts, setCatalogs, setMarketingAssets } = useStore.getState();
  
  // Set all states in store
  setUser(DEMO_USER);
  setShop(getDemoShop());
  setShops([getDemoShop()]);
  setProducts(getDemoProducts());
  setCatalogs([getDemoCatalog() as any]);
  setMarketingAssets(getDemoMarketing() as any);
}
