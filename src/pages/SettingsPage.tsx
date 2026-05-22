import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Store, 
  Sparkles, 
  Instagram, 
  Phone, 
  Globe, 
  MapPin, 
  Save, 
  Camera,
  Loader2,
  User
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { translations } from '@/lib/translations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { ShopCategory } from '@/types';
import SmartLogoGenerator from '@/components/SmartLogoGenerator';
import { COUNTRIES, getCountryConfig } from '@/config/countries';
import { MapboxAutocomplete, MapboxWrapper } from '@/components/MapboxAutocomplete';
import { MapPreview } from '@/components/MapPreview';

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

export default function SettingsPage() {
  const { shop, language, setShop } = useStore();
  const t = translations[language];
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Mixed Store' as ShopCategory,
    description: '',
    instagram: '',
    tiktok: '',
    whatsapp: '',
    website: '',
    address: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    platforms: [] as string[],
    logoUrl: '',
    openingTime: '',
    closingTime: '',
    country: ''
  });
  const [newPlatform, setNewPlatform] = useState('');

  const PREDEFINED_PLATFORMS = [
    'GoFood', 'GrabFood', 'ShopeeFood', 'Tokopedia', 'TikTok Shop', 'WhatsApp', 'Personal Website'
  ];

  useEffect(() => {
    if (shop) {
      setFormData({
        name: shop.name || '',
        category: (shop.category as ShopCategory) || 'Mixed Store',
        description: shop.description || '',
        instagram: shop.instagram || '',
        tiktok: shop.tiktok || '',
        whatsapp: shop.whatsapp || '',
        website: shop.website || '',
        address: shop.address || '',
        latitude: shop.latitude,
        longitude: shop.longitude,
        platforms: shop.platforms || [],
        logoUrl: shop.logoUrl || '',
        openingTime: shop.openingTime || '',
        closingTime: shop.closingTime || '',
        country: shop.country || 'Indonesia'
      });
    }
  }, [shop]);

  const togglePlatform = (platform: string) => {
    const current = formData.platforms;
    if (current.includes(platform)) {
      setFormData({ ...formData, platforms: current.filter(p => p !== platform) });
    } else {
      setFormData({ ...formData, platforms: [...current, platform] });
    }
  };

  const addCustomPlatform = () => {
    if (newPlatform && !formData.platforms.includes(newPlatform)) {
      setFormData({ ...formData, platforms: [...formData.platforms, newPlatform] });
      setNewPlatform('');
    }
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!shop || !db) return;

    setLoading(true);
    try {
      const shopRef = doc(db, 'shops', shop.id);
      const updateData = {
        ...formData,
        latitude: formData.latitude ?? null,
        longitude: formData.longitude ?? null,
        updatedAt: serverTimestamp()
      };
      
      await updateDoc(shopRef, updateData);
      
      // Update local store to reflect changes immediately
      setShop({
        ...shop,
        ...formData,
        updatedAt: new Date()
      });
      
      toast.success(language === 'en' ? 'Settings saved successfully' : 'Pengaturan berhasil disimpan');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `shops/${shop.id}`);
      toast.error(language === 'en' ? 'Failed to update settings' : 'Gagal memperbarui pengaturan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-[1440px] mx-auto h-[calc(100vh-8rem)] flex flex-col px-4">
        <form onSubmit={handleSubmit} className="flex flex-col h-full gap-8">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-border/40">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg">
                   <Store className="w-6 h-6" />
                </div>
                <div>
                   <h1 className="text-2xl font-heading font-black italic tracking-tight">{t.settings}</h1>
                   <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest opacity-60">Manage your store presence</p>
                </div>
             </div>
             
             <Button 
                type="submit"
                disabled={loading} 
                className="rounded-2xl h-11 px-6 shadow-xl cinematic-shadow font-bold gap-2 hover:scale-105 transition-transform"
             >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {t.save}
             </Button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2">
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12"
             >
                {/* Left Column: General & Contact - taking 7/12 */}
                <div className="lg:col-span-7 space-y-8">
                   {/* General Info Card */}
                   <div className="bg-white rounded-[56px] p-12 border border-zinc-100 shadow-2xl shadow-black/[0.02] relative group/general transition-all duration-500 hover:shadow-black/[0.05]">
                      <div className="flex items-center gap-5 mb-10">
                         <div className="w-14 h-14 rounded-[22px] bg-primary/10 text-primary flex items-center justify-center transition-transform group-hover/general:rotate-6 shadow-inner">
                            <User className="w-7 h-7" />
                         </div>
                         <div>
                            <h3 className="text-2xl font-heading font-black italic tracking-tight">General Profile</h3>
                            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground/50">Core Brand Details</p>
                         </div>
                      </div>

                      <div className="space-y-8">
                         <div className="space-y-4">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.shop_name}</Label>
                            <Input 
                               value={formData.name}
                               onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                               className="h-16 rounded-[28px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-primary/5 focus:bg-white focus:border-primary/20 transition-all text-xl font-bold px-6 shadow-inner"
                               placeholder="Ex: Coffee & Co"
                            />
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                               <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">Business Category</Label>
                               <div className="space-y-3">
                                 <Select 
                                    value={CATEGORIES.includes(formData.category) ? formData.category : 'Other'}
                                    onValueChange={(val: string) => {
                                      if (val !== 'Other') {
                                        setFormData({ ...formData, category: val as ShopCategory });
                                      } else {
                                        setFormData({ ...formData, category: '' as ShopCategory });
                                      }
                                    }}
                                 >
                                    <SelectTrigger className="h-16 rounded-[28px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-primary/5 focus:bg-white transition-all text-lg font-bold px-6 shadow-inner">
                                       <SelectValue placeholder="Select Category" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-3xl shadow-3xl border-zinc-100 p-2">
                                       {CATEGORIES.map(cat => (
                                          <SelectItem key={cat} value={cat} className="rounded-2xl h-12 capitalize font-bold text-base">{cat}</SelectItem>
                                       ))}
                                       <SelectItem value="Other" className="rounded-2xl h-12 capitalize font-black text-primary italic text-base">Other / Custom...</SelectItem>
                                    </SelectContent>
                                 </Select>
                                 
                                 {(!CATEGORIES.includes(formData.category as ShopCategory)) && (
                                   <motion.div 
                                     initial={{ opacity: 0, y: -10 }} 
                                     animate={{ opacity: 1, y: 0 }}
                                   >
                                     <Input 
                                       value={formData.category}
                                       onChange={(e) => setFormData({ ...formData, category: e.target.value as ShopCategory })}
                                       placeholder="Type your custom category..."
                                       className="h-14 rounded-[24px] bg-white border-primary/20 focus:ring-8 focus:ring-primary/5 transition-all text-base font-bold px-6"
                                     />
                                   </motion.div>
                                 )}
                               </div>
                            </div>

                             <div className="space-y-4">
                               <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.instagram_handle}</Label>
                               <div className="relative group/insta">
                                  <Instagram className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-pink-500/50 z-10 transition-colors group-focus-within/insta:text-pink-500" />
                                  <span className="absolute left-14 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground opacity-40">@</span>
                                  <Input 
                                     value={formData.instagram}
                                     onChange={(e) => setFormData({ ...formData, instagram: e.target.value.replace(/^@/, '') })}
                                     placeholder="username"
                                     className="h-16 pl-20 rounded-[28px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-primary/5 focus:bg-white transition-all text-lg font-bold shadow-inner"
                                  />
                               </div>
                            </div>

                             <div className="space-y-4">
                               <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.tiktok_handle}</Label>
                               <div className="relative group/tiktok">
                                  <div className="absolute left-6 top-1/2 -translate-y-1/2 z-10 transition-colors group-focus-within/tiktok:text-foreground/80 text-muted-foreground/50">
                                     <svg 
                                       viewBox="0 0 24 24" 
                                       fill="none" 
                                       stroke="currentColor" 
                                       strokeWidth="2.5" 
                                       strokeLinecap="round" 
                                       strokeLinejoin="round" 
                                       className="w-6 h-6"
                                     >
                                       <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                                     </svg>
                                  </div>
                                  <span className="absolute left-14 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground opacity-40">@</span>
                                  <Input 
                                     value={formData.tiktok}
                                     onChange={(e) => setFormData({ ...formData, tiktok: e.target.value.replace(/^@/, '') })}
                                     placeholder="username"
                                     className="h-16 pl-20 rounded-[28px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-primary/5 focus:bg-white transition-all text-lg font-bold shadow-inner"
                                  />
                               </div>
                            </div>
                         </div>

                         <div className="space-y-4">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">Store Tagline / Bio</Label>
                            <Input 
                               value={formData.description}
                               onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                               className="h-16 rounded-[28px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-primary/5 focus:bg-white transition-all text-lg font-bold px-6 shadow-inner"
                               placeholder="What makes your shop special?"
                            />
                         </div>
                      </div>
                   </div>

                   {/* Presence & Location Card */}
                   <div className="bg-white rounded-[56px] p-12 border border-zinc-100 shadow-2xl shadow-black/[0.02] relative group/location transition-all duration-500 hover:shadow-black/[0.05]">
                      <div className="flex items-center gap-5 mb-10">
                         <div className="w-14 h-14 rounded-[22px] bg-red-500/10 text-red-600 flex items-center justify-center transition-transform group-hover/location:rotate-6 shadow-inner">
                            <MapPin className="w-7 h-7" />
                         </div>
                         <div>
                            <h3 className="text-2xl font-heading font-black italic tracking-tight">Location & Presence</h3>
                            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground/50">Point of Presence</p>
                         </div>
                      </div>

                      <div className="space-y-10">
                         <div className="space-y-6">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1 underline decoration-primary/20 underline-offset-8">Marketplace Presence</Label>
                             <div className="flex flex-wrap gap-3">
                               {/* Predefined Platforms */}
                               {PREDEFINED_PLATFORMS.map(p => (
                                  <button
                                     key={p}
                                     id={`platform-chip-${p.toLowerCase().replace(/\s+/g, '-')}`}
                                     type="button"
                                     onClick={() => togglePlatform(p)}
                                     className={`px-6 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all border ${
                                        formData.platforms.includes(p)
                                        ? 'bg-primary text-white border-primary shadow-xl shadow-primary/20 scale-105 ring-8 ring-primary/5'
                                        : 'bg-zinc-50/80 text-foreground/40 border-zinc-100 hover:border-primary/40 hover:bg-white hover:text-primary'
                                     }`}
                                  >
                                     {p}
                                  </button>
                               ))}
                               
                               {/* Custom Platforms */}
                               {formData.platforms.filter(p => !PREDEFINED_PLATFORMS.includes(p)).map(p => (
                                  <motion.button
                                     initial={{ scale: 0.8, opacity: 0 }}
                                     animate={{ scale: 1, opacity: 1 }}
                                     key={p}
                                     id={`platform-chip-custom-${p.toLowerCase().replace(/\s+/g, '-')}`}
                                     type="button"
                                     onClick={() => togglePlatform(p)}
                                     className="px-6 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all border bg-primary text-white border-primary shadow-xl shadow-primary/20 scale-105 ring-8 ring-primary/5 flex items-center gap-2"
                                  >
                                     {p}
                                     <span className="text-[8px] opacity-40">CUSTOM</span>
                                  </motion.button>
                               ))}
                            </div>
                            <div className="flex gap-4">
                               <Input 
                                  value={newPlatform}
                                  onChange={(e) => setNewPlatform(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      addCustomPlatform();
                                    }
                                  }}
                                  placeholder="Type custom presence & press enter..."
                                  className="h-14 rounded-[24px] bg-zinc-50/50 border-zinc-100 font-bold px-6 shadow-inner"
                               />
                               <Button 
                                  type="button"
                                  onClick={addCustomPlatform}
                                  variant="outline" 
                                  className="h-14 rounded-[24px] px-8 border-zinc-200 font-black text-[11px] uppercase tracking-[0.2em] hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm group"
                               >
                                  <Sparkles className="w-3 h-3 mr-2 text-primary group-hover:text-white transition-colors" />
                                  Add
                               </Button>
                            </div>
                         </div>

                         <div className="space-y-6 pt-10 border-t border-zinc-100/80">
                            <Label className="text-[11px] font-black uppercase tracking-widest text-foreground/40 ml-1">Physical Address</Label>
                            <MapboxWrapper>
                               <MapboxAutocomplete 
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
                                  placeholder="Search for address..."
                                  className="h-[72px] rounded-[32px] bg-white border-zinc-100 focus:ring-12 focus:ring-primary/5 transition-all text-lg font-bold shadow-xl px-8"
                               />
                            </MapboxWrapper>

                            <textarea
                               id="manual-address-textarea"
                               value={formData.address}
                               onChange={(e) => {
                                  const textVal = e.target.value;
                                  const mockCoords = generateMockCoords(textVal);
                                  setFormData({ 
                                     ...formData, 
                                     address: textVal,
                                     latitude: mockCoords.latitude || formData.latitude,
                                     longitude: mockCoords.longitude || formData.longitude
                                  });
                               }}
                               placeholder="Manual address adjustments..."
                               className="w-full min-h-[120px] p-8 rounded-[40px] bg-zinc-50/50 border border-zinc-100 focus:ring-12 focus:ring-primary/5 transition-all text-base font-bold resize-none shadow-inner placeholder:italic placeholder:font-medium"
                            />

                            <div className="aspect-[2/1] rounded-[48px] overflow-hidden border border-zinc-100 shadow-2xl group/map transform transition-all hover:scale-[1.01]">
                               <MapPreview lat={formData.latitude} lng={formData.longitude} />
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Right Column: Style & Visuals - taking 5/12 */}
                <div className="lg:col-span-5 space-y-8">
                   {/* Brand Identity Card */}
                   <div className="bg-primary rounded-[56px] p-12 text-white shadow-2xl shadow-primary/40 relative overflow-hidden group/brand transform transition-all duration-500 hover:-translate-y-2">
                      <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/brand:scale-125 transition-transform duration-700" />
                      <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 pointer-events-none group-hover/brand:scale-125 transition-transform duration-700" />
                      
                      <div className="relative z-10 space-y-10">
                         <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-[22px] bg-white/20 text-white flex items-center justify-center backdrop-blur-xl border border-white/30 shadow-inner">
                               <Camera className="w-7 h-7" />
                            </div>
                            <div>
                               <h3 className="text-2xl font-heading font-black italic tracking-tight">Brand Identity</h3>
                               <p className="text-[11px] font-black uppercase tracking-[0.25em] text-white/50">Visual Design Studio</p>
                            </div>
                         </div>
                         
                         <div className="flex flex-col items-center gap-10">
                            <div className="relative">
                               <div className="absolute -inset-14 bg-white/10 blur-[120px] animate-pulse" />
                               <motion.div 
                                 whileHover={{ rotate: 0, scale: 1.05 }}
                                 className="w-56 h-56 rounded-[64px] bg-white p-4 relative shadow-2xl rotate-3 transition-all duration-700 ease-out-expo"
                               >
                                  <img 
                                     src={formData.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${formData.name}`} 
                                     className="w-full h-full object-cover rounded-[48px]" 
                                     alt="preview" 
                                     referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-black rounded-3xl flex items-center justify-center transform rotate-12 shadow-3xl border-4 border-primary">
                                     <Sparkles className="w-8 h-8 text-primary" />
                                  </div>
                               </motion.div>
                            </div>
                            
                            <div className="w-full bg-white/5 backdrop-blur-md rounded-[32px] p-2 border border-white/10">
                               <SmartLogoGenerator 
                                  category={formData.category} 
                                  shopName={formData.name}
                                  onLogoSelect={(url) => setFormData({ ...formData, logoUrl: url })}
                                  onDark={true}
                               />
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Contact & Hours Card */}
                   <div className="bg-white rounded-[56px] p-12 border border-zinc-100 shadow-2xl shadow-black/[0.02] relative group/contact transition-all duration-500 hover:shadow-black/[0.05]">
                      <div className="flex items-center gap-5 mb-10">
                         <div className="w-14 h-14 rounded-[22px] bg-green-500/10 text-green-600 flex items-center justify-center transition-transform group-hover/contact:rotate-6 shadow-inner">
                            <Phone className="w-7 h-7" />
                         </div>
                         <div>
                            <h3 className="text-2xl font-heading font-black italic tracking-tight">Contact & Operation</h3>
                            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground/50">Business Availability</p>
                         </div>
                      </div>

                      <div className="space-y-10">
                         <div className="space-y-4">
                            <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/40 ml-1">WhatsApp Primary *</Label>
                            <div className="relative group/wa flex items-center">
                               <div className="absolute -inset-1 bg-green-500/5 rounded-[32px] opacity-0 group-focus-within/wa:opacity-100 transition-opacity pointer-events-none" />
                               
                               <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20">
                                 <Select 
                                    value={formData.country} 
                                    onValueChange={(val) => setFormData({ ...formData, country: val })}
                                 >
                                    <SelectTrigger className="h-14 w-auto min-w-[120px] px-5 bg-white border-zinc-100 rounded-[24px] shadow-sm hover:shadow-md hover:border-primary/30 transition-all flex items-center justify-center gap-2 group/trigger">
                                       <span className="text-2xl leading-none">{getCountryConfig(formData.country).flag}</span>
                                       <span className="text-xl font-black italic text-primary">{getCountryConfig(formData.country).dialCode}</span>
                                    </SelectTrigger>
                                    <SelectContent className="rounded-3xl shadow-3xl border-zinc-100 p-2 min-w-[240px]">
                                       {COUNTRIES.map(c => (
                                          <SelectItem key={c.name} value={c.name} className="rounded-2xl h-14 cursor-pointer">
                                             <div className="flex items-center gap-4 w-full">
                                                <span className="text-3xl">{c.flag}</span>
                                                <span className="font-bold text-base">{c.name}</span>
                                                <span className="text-xs font-black italic text-primary/40 ml-auto">{c.dialCode}</span>
                                             </div>
                                          </SelectItem>
                                       ))}
                                    </SelectContent>
                                 </Select>
                               </div>
                               <Input 
                                  value={formData.whatsapp}
                                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                                  placeholder="821..."
                                  className="h-20 pl-[185px] pr-8 rounded-[30px] bg-zinc-50/50 border-zinc-100 focus:ring-12 focus:ring-green-500/5 focus:bg-white transition-all text-2xl font-black italic shadow-inner"
                                  required
                               />
                            </div>
                         </div>

                         <div className="pt-10 border-t border-zinc-100/80">
                            <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-foreground/40 ml-1 mb-6 block">Operating Schedule</Label>
                            <div className="grid grid-cols-2 gap-6">
                               <div className="bg-zinc-50/80 p-6 rounded-[32px] border border-zinc-100/50 shadow-inner group/time">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2 mb-3 block transition-colors group-focus-within/time:text-primary">{t.opening_time}</Label>
                                  <Input 
                                     type="time"
                                     value={formData.openingTime}
                                     onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })}
                                     className="h-14 rounded-[20px] bg-white border-white font-black text-xl shadow-sm focus:ring-8 focus:ring-primary/5 transition-all"
                                  />
                               </div>
                               <div className="bg-zinc-50/80 p-6 rounded-[32px] border border-zinc-100/50 shadow-inner group/time">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2 mb-3 block transition-colors group-focus-within/time:text-primary">{t.closing_time}</Label>
                                  <Input 
                                     type="time"
                                     value={formData.closingTime}
                                     onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })}
                                     className="h-14 rounded-[20px] bg-white border-white font-black text-xl shadow-sm focus:ring-8 focus:ring-primary/5 transition-all"
                                  />
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                   
                   {/* Quick Tip / Stats */}
                   <div className="bg-zinc-900 rounded-[40px] p-8 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                         <Sparkles className="w-12 h-12" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-2">Pro Tip</p>
                      <p className="text-sm font-medium leading-relaxed opacity-80">
                         Adding a clear physical address and linking your Instagram increases customer trust by up to 40%.
                      </p>
                   </div>
                </div>
             </motion.div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
