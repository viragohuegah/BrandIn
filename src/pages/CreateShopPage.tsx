import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Store, Camera, Instagram, Phone, Globe, ChevronRight, Wand2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { ShopCategory } from '@/types';
import { translations } from '@/lib/translations';
import SmartLogoGenerator from '@/components/SmartLogoGenerator';
import { useStore } from '@/store/useStore';
import { COUNTRIES, getCountryConfig } from '@/config/countries';
import { MapboxAutocomplete, MapboxWrapper } from '@/components/MapboxAutocomplete';
import { MapPreview } from '@/components/MapPreview';
import { getProductSeedsByCategory } from '@/lib/productSeeds';

const generateMockCoords = (address: string) => {
  if (!address) return { latitude: undefined, longitude: undefined };
  const baseLat = -6.2240;
  const baseLng = 106.8090;
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = address.charCodeAt(i) + ((hash << 5) - hash);
  }
  const latShift = (hash % 100) / 10000;
  const lngShift = ((hash >> 8) % 100) / 10000;
  return {
    latitude: baseLat + latShift,
    longitude: baseLng + lngShift
  };
};

const CATEGORIES: ShopCategory[] = [
  'Food & Beverage',
  'Coffee Shop',
  'Fashion',
  'Beauty',
  'Accessories',
  'Electronics',
  'Bakery',
  'Floral',
  'Thrift Store',
  'Mixed Store'
];

export default function CreateShopPage() {
  const navigate = useNavigate();
  const { language } = useStore();
  const t = translations[language];
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '' as ShopCategory,
    description: '',
    instagram: '',
    tiktok: '',
    whatsapp: '',
    website: '',
    onlineStore: '',
    country: 'Indonesia',
    address: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    platforms: [] as string[],
    logoUrl: '',
    openingTime: '',
    closingTime: ''
  });

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleLoadInstantDemo = async () => {
    const { user, setShop, setShops, setProducts } = useStore.getState();
    const userId = user?.uid || 'demo-user-123';
    
    setLoading(true);
    
    const mockShopInfo = {
      id: 'demo-shop-' + Date.now(),
      name: 'Kopi Nusantara Artisan',
      category: 'Coffee Shop' as ShopCategory,
      description: 'Specialty coffee roastery and traditional Indonesian snacks with a modern twist.',
      instagram: 'kopinusantara.artisan',
      tiktok: 'kopinusantara.artisan',
      whatsapp: '81234567890',
      website: 'www.kopinusantara-artisan.com',
      address: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan',
      latitude: -6.223847,
      longitude: 106.809315,
      country: 'Indonesia',
      ownerId: userId,
      logoUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=300&q=80',
      platforms: ['GoFood', 'GrabFood', 'WhatsApp'],
      openingTime: '08:00',
      closingTime: '22:00',
      isLocalFallback: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const seedProducts = getProductSeedsByCategory('Coffee Shop');
    const mockProducts = seedProducts.map((p, index) => ({
      ...p,
      id: `p-seed-${index}-${Date.now()}`,
      shopId: mockShopInfo.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

    // Save locally first so the user gets access INSTANTLY
    setShop(mockShopInfo);
    setShops([mockShopInfo]);
    setProducts(mockProducts);

    // Silent background write to Firestore
    if (db && user && user.uid !== 'demo-user-123') {
      try {
        const shopsPath = 'shops';
        const docRef = await addDoc(collection(db, shopsPath), {
          name: mockShopInfo.name,
          category: mockShopInfo.category,
          description: mockShopInfo.description,
          instagram: mockShopInfo.instagram,
          tiktok: mockShopInfo.tiktok,
          whatsapp: mockShopInfo.whatsapp,
          website: mockShopInfo.website,
          address: mockShopInfo.address,
          country: mockShopInfo.country,
          ownerId: userId,
          logoUrl: mockShopInfo.logoUrl,
          platforms: mockShopInfo.platforms,
          openingTime: mockShopInfo.openingTime,
          closingTime: mockShopInfo.closingTime,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        
        const productsPath = `shops/${docRef.id}/products`;
        const promises = seedProducts.map(p => {
          return addDoc(collection(db!, productsPath), {
            ...p,
            shopId: docRef.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        });
        await Promise.all(promises);

        const realShop = { ...mockShopInfo, id: docRef.id, isLocalFallback: false };
        setShop(realShop);
        setShops([realShop]);
      } catch (err) {
        console.warn('Silent fallback activated, saving store locally:', err);
      }
    }

    setLoading(false);
    toast.success(language === 'en' ? 'Successfully loaded Demo Shop with 5 specialty products!' : 'Berhasil memuat Toko Kopi Demo Nusantara dengan 5 produk unggulan!');
    navigate('/dashboard');
  };

  const handleSubmit = async () => {
    const { user } = useStore.getState();
    if (!user) return;
    setLoading(true);
    try {
      if (!db) {
        throw new Error('Database not connected');
      }

      const shopsPath = 'shops';
      let newShopId = '';
      try {
        const docRef = await addDoc(collection(db, shopsPath), {
          ...formData,
          latitude: formData.latitude ?? null,
          longitude: formData.longitude ?? null,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        newShopId = docRef.id;

        // Auto-seed 5 default beautiful products based on the chosen category
        try {
          const seedProducts = getProductSeedsByCategory(formData.category);
          const productsPath = `shops/${newShopId}/products`;
          const seedPromises = seedProducts.map(prod => {
            return addDoc(collection(db!, productsPath), {
              ...prod,
              shopId: newShopId,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          });
          await Promise.all(seedPromises);
          console.log('Successfully seeded 5 sample products for shop', newShopId);
        } catch (seedErr) {
          console.error('Failed to seed products automatically:', seedErr);
        }

      } catch (err) {
        console.warn('Firestore creation failed, proceeding in sandbox local mode:', err);
        const tempShopId = 'local-shop-' + Date.now();
        const fallbackShop = {
          id: tempShopId,
          ...formData,
          ownerId: user.uid,
          isLocalFallback: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        } as any;
        
        const seedProducts = getProductSeedsByCategory(formData.category);
        const fallbackProducts = seedProducts.map((p, ix) => ({
          ...p,
          id: `p-local-${ix}-${Date.now()}`,
          shopId: tempShopId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));

        const { setShop, setShops, setProducts } = useStore.getState();
        setShop(fallbackShop);
        setShops([fallbackShop]);
        setProducts(fallbackProducts);

        toast.info(language === 'en' ? 'Running in Sandbox Mode (Local State)!' : 'Toko dimuat dalam Mode Sandbox (Penyimpanan Lokal)!');
        navigate('/dashboard');
        return;
      }
      
      toast.success(language === 'en' ? 'Your shop has been created with 5 curated demo products!' : 'Toko Anda telah dibuat dengan 5 produk demo terkurasi!');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error('Failed to create shop. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-accent/30 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <div className="mb-12">
           <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white cinematic-shadow">
                    <Store className="w-6 h-6" />
                 </div>
                 <div>
                    <h1 className="text-2xl font-heading font-bold">Create Your Shop</h1>
                    <p className="text-muted-foreground text-sm">Step {step} of 2: {step === 1 ? 'Shop Details' : 'Branding'}</p>
                 </div>
              </div>
              {useStore.getState().shops.length > 0 && (
                 <Button variant="ghost" className="rounded-xl" onClick={() => navigate('/dashboard')}>
                    Cancel
                 </Button>
              )}
              <div className="flex gap-2">
                 {[1, 2].map(i => (
                    <div key={i} className={`h-1.5 w-8 rounded-full transition-all duration-500 ${step >= i ? 'bg-primary' : 'bg-primary/20'}`} />
                 ))}
              </div>
           </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-4xl p-8 cinematic-shadow space-y-6"
            >
              {/* Quick Seed Demo Option */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50/80 border border-amber-200/50 rounded-3xl p-5 mb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                    <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
                    <span>{language === 'en' ? 'Quick Start: Load Demo Shop' : 'Mulai Instan dengan Toko Demo'}</span>
                  </div>
                  <p className="text-xs text-amber-800/80 leading-relaxed max-w-sm font-medium text-left">
                    {language === 'en' 
                      ? 'Skip form and setup instantly with a premium coffee shop and 5 premium catalog products.' 
                      : 'Lompati form dan bersiap instan memakai Toko Kopi Premium beserta 5 produk katalog siap pajang.'}
                  </p>
                </div>
                <Button 
                  onClick={handleLoadInstantDemo} 
                  type="button"
                  className="bg-amber-600 hover:bg-amber-700 active:scale-95 transition-all text-white rounded-2xl px-5 py-2.5 h-auto text-xs font-bold gap-1.5 self-stretch sm:self-auto text-center font-heading"
                >
                  {language === 'en' ? 'Load Coffee Shop ☕' : 'Mulai Instan ☕'}
                </Button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t.shop_name} *</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Kopi Senja, Boutique Lane" 
                    className="h-11 rounded-xl text-sm"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Shop Category *</Label>
                  <Select 
                    onValueChange={(val: ShopCategory) => setFormData({ ...formData, category: val })}
                    value={formData.category}
                  >
                    <SelectTrigger className="h-11 rounded-xl text-sm">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="desc">{t.description}</Label>
                  <Input 
                    id="desc" 
                    placeholder="Tell us about your business..." 
                    className="h-11 rounded-xl text-sm"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">{t.shop_count_neg} *</Label>
                    <Select 
                      onValueChange={(val) => setFormData({ ...formData, country: val })}
                      value={formData.country}
                    >
                      <SelectTrigger className="h-11 rounded-xl text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map(c => (
                          <SelectItem key={c.name} value={c.name}>
                            {c.flag} {c.name} ({c.currency})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                   <div className="space-y-2">
                    <Label>{t.shop_alamat} (Optional)</Label>
                    <MapboxWrapper>
                      <MapboxAutocomplete 
                        placeholder="Street, City..." 
                        className="h-11 rounded-xl text-sm"
                        value={formData.address}
                        onChange={(val, lat, lng) => {
                          const mockCoords = generateMockCoords(val);
                          setFormData({ 
                            ...formData, 
                            address: val,
                            latitude: lat || mockCoords.latitude || formData.latitude,
                            longitude: lng || mockCoords.longitude || formData.longitude
                          });
                        }}
                      />
                    </MapboxWrapper>
                    {formData.latitude && formData.longitude && (
                      <div className="mt-4 aspect-video rounded-3xl overflow-hidden border border-zinc-100 shadow-sm">
                        <MapPreview lat={formData.latitude} lng={formData.longitude} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">{t.operating_hours}</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <Label className="text-xs font-bold text-muted-foreground">{t.opening_time}</Label>
                       <Input 
                         type="time" 
                         className="h-11 rounded-xl text-sm"
                         value={formData.openingTime}
                         onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })}
                       />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-xs font-bold text-muted-foreground">{t.closing_time}</Label>
                       <Input 
                         type="time" 
                         className="h-11 rounded-xl text-sm"
                         value={formData.closingTime}
                         onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })}
                       />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">Available At</Label>
                  <div className="flex flex-wrap gap-2">
                    {['GoFood', 'GrabFood', 'ShopeeFood', 'Tokopedia', 'WhatsApp'].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          const current = formData.platforms;
                          if (current.includes(p)) {
                            setFormData({ ...formData, platforms: current.filter(x => x !== p) });
                          } else {
                            setFormData({ ...formData, platforms: [...current, p] });
                          }
                        }}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                          formData.platforms.includes(p)
                          ? 'bg-primary text-white border-primary shadow-md'
                          : 'bg-zinc-50 text-foreground/40 border-zinc-200'
                        }`}
                        id={`btn-platform-${p}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">Social & Links (Optional)</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Instagram className="w-4 h-4 text-pink-500" /> {t.instagram_handle}</Label>
                      <div className="relative group">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground opacity-40">@</span>
                        <Input 
                            placeholder="username" 
                            className="h-11 pl-7 rounded-xl text-sm"
                            value={formData.instagram}
                            onChange={(e) => setFormData({ ...formData, instagram: e.target.value.replace(/^@/, '') })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <svg 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          className="w-4 h-4"
                        >
                          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                        </svg>
                        {t.tiktok_handle}
                      </Label>
                      <div className="relative group">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground opacity-40">@</span>
                        <Input 
                            placeholder="username" 
                            className="h-11 pl-7 rounded-xl text-sm"
                            value={formData.tiktok}
                            onChange={(e) => setFormData({ ...formData, tiktok: e.target.value.replace(/^@/, '') })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Phone className="w-4 h-4 text-green-500" /> WhatsApp *</Label>
                      <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold opacity-40">
                            {getCountryConfig(formData.country).dialCode}
                          </span>
                          <Input 
                              placeholder="821..." 
                              className="h-11 pl-14 rounded-xl text-sm"
                              value={formData.whatsapp}
                              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                          />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Globe className="w-4 h-4 text-blue-500" /> Website</Label>
                      <Input 
                          placeholder="https://..." 
                          className="h-11 rounded-xl text-sm"
                          value={formData.website}
                          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Store className="w-4 h-4 text-orange-500" /> Online Store</Label>
                      <Input 
                          placeholder="Shopee/Tokopedia link" 
                          className="h-11 rounded-xl text-sm"
                          value={formData.onlineStore}
                          onChange={(e) => setFormData({ ...formData, onlineStore: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                 <Button 
                   disabled={!formData.name || !formData.category || !formData.whatsapp || !formData.country}
                   onClick={handleNext} 
                   className="w-full h-12 rounded-full text-base bg-primary hover:bg-primary/90 text-white shadow-lg"
                 >
                   Continue <ChevronRight className="ml-2 w-4 h-4" />
                 </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
               key="step2"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="bg-white rounded-4xl p-8 cinematic-shadow space-y-8"
            >
               <div className="text-center space-y-2">
                  <div className="w-20 h-20 bg-accent rounded-3xl mx-auto flex items-center justify-center text-primary mb-4">
                     <Camera className="w-10 h-10" />
                  </div>
                  <h2 className="text-xl font-heading font-bold">Shop Branding</h2>
                  <p className="text-muted-foreground">Choose your logo. You can upload your own or let our system generate one for you.</p>
               </div>

               <SmartLogoGenerator 
                  category={formData.category} 
                  shopName={formData.name}
                  description={formData.description}
                  onLogoSelect={(url) => setFormData({ ...formData, logoUrl: url })}
               />

               <div className="flex gap-4 pt-4">
                  <Button variant="ghost" onClick={handleBack} className="h-12 px-6 rounded-full text-sm">Back</Button>
                  <Button 
                    disabled={loading}
                    onClick={handleSubmit} 
                    className="flex-1 h-12 rounded-full text-base bg-primary hover:bg-primary/90 text-white shadow-lg"
                  >
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Finish Setup <Sparkles className="ml-2 w-4 h-4" />
                  </Button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center text-sm text-muted-foreground">
           <p>✨ BrandIn will automatically suggest brand styles based on your category.</p>
        </div>
      </div>
    </div>
  );
}
