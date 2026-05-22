import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Wand2, 
  Image as ImageIcon, 
  Trash2, 
  Download, 
  Plus, 
  Check, 
  ChevronRight,
  Loader2,
  Megaphone,
  Layout,
  Instagram,
  Store,
  LayoutGrid,
  Calendar,
  AlertCircle,
  Upload,
  X,
  FileText,
  Image as ImageFile,
  Type,
  Layout as LayoutIcon,
  ShoppingBag,
  Smartphone,
  Zap,
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { translations } from '@/lib/translations';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { ai, MODELS } from '@/lib/gemini';
import { getFallbackCatalogCover } from '@/lib/unsplashFallbacks';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { MarketingType, MarketingAsset, Product, DesignLayout } from '@/types';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import ImageCropper from '@/components/ImageCropper';

const compressImage = async (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      // Standardize size to avoid giant docs
      const maxDimension = 2000; 
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height / width) * maxDimension);
          width = maxDimension;
        } else {
          width = Math.round((width / height) * maxDimension);
          height = maxDimension;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      }
      
      // JPEG is much smaller than PNG for photos/marketing
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve(base64Str); // Fallback
    img.src = base64Str;
  });
};

const MARKETING_TYPES: { type: MarketingType; icon: any; description: string }[] = [
  { type: 'Instagram Post', icon: Instagram, description: 'Square (1:1) content optimized for Instagram feed' },
  { type: 'Story', icon: Smartphone, description: 'Vertical (9:16) content for Instagram & WhatsApp' },
  { type: 'A4 Poster', icon: FileText, description: 'Standard document size (1:1.41) for print' },
  { type: 'Banner', icon: Store, description: 'Large format signage for stalls and shops' },
  { type: 'Flyer', icon: Zap, description: 'Handout materials for physical promotion' },
  { type: 'Marketplace', icon: ShoppingBag, description: 'Product covers optimized for Shopee & Tokopedia' },
];

const DESIGN_PRESETS = [
  { id: 'warung-klasik', name: 'Warung Klasik', style: 'High contrast yellow/red, thick black shadows, bold street food aesthetic', preview: 'bg-yellow-400' },
  { id: 'street-hawker', name: 'Street Hawker', style: 'Neon accents, high impact typography, large price badges, vibrant energy', preview: 'bg-orange-500' },
  { id: 'modern-kedai', name: 'Modern Kedai', style: 'Clean minimalist grid, sophisticated product focus, sharp Geist typography', preview: 'bg-white' },
  { id: 'pasar-signature', name: 'Pasar Signature', style: 'Bold earthy tones, textured elements, artisanal feel, price-driven layout', preview: 'bg-amber-100' },
  { id: 'premium-umkm', name: 'Premium UMKM', style: 'Dark elegant backdrop, gold/warm accents, serif headlines, cinematic spacing', preview: 'bg-slate-950' },
];

export default function MarketingPage() {
  const navigate = useNavigate();
  const { shop, products, language, marketingAssets, setMarketingAssets, user } = useStore();
  const isDemo = user?.email === 'demo@brandin.com';
  const t = translations[language];
  
  const [selectedType, setSelectedType] = useState<MarketingType>(MARKETING_TYPES[0].type);
  const [orientation, setOrientation] = useState<'Portrait' | 'Landscape'>('Landscape');
  const [selectedPreset, setSelectedPreset] = useState(DESIGN_PRESETS[0].id);
  const [campaignGoal, setCampaignGoal] = useState('');
  const [mainHeadline, setMainHeadline] = useState('');
  const [contentType, setContentType] = useState('Static High-Res');
  const [styleLevel, setStyleLevel] = useState('High Impact');
  const [visualDescription, setVisualDescription] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  
  // New: Visual Reference state
  const [referenceImage, setReferenceImage] = useState<{data: string, type: string} | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Assets are now managed by App.tsx synchronization
    setIsFetching(false);
  }, [shop, marketingAssets]);

  const handleProductToggle = (id: string) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setCropSource(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = async (croppedUrl: string) => {
    const compressedUrl = await compressImage(croppedUrl);
    setReferenceImage({
      data: compressedUrl.split(',')[1],
      type: 'image/jpeg'
    });
    setCropSource(null);
    toast.success("Reference styled! System will now follow this inspiration.");
  };

  const generateBrandAsset = async () => {
    if (!shop) {
      toast.error("Shop session error. Please refresh.");
      return;
    }

    setIsGenerating(true);
    try {
      const selectedProducts = selectedProductIds.length > 0 
        ? products.filter(p => selectedProductIds.includes(p.id))
        : products.slice(0, 3);
      
      const productsContext = products.map(p => `${p.name} (Rp${p.price.toLocaleString()})`).join(', ');
      const featuredContext = selectedProducts.map(p => `${p.name} (Rp${p.price.toLocaleString()})`).join(', ');
      const platformsContext = shop.platforms && shop.platforms.length > 0 ? `Available at: ${shop.platforms.join(', ')}` : '';
      const addressContext = shop.address ? `Location: ${shop.address}` : '';
      
      const selectedPresetInfo = DESIGN_PRESETS.find(p => p.id === selectedPreset);

      // 1. Generate the final professional banner image directly
      const imagePrompt = `Create a professional, high-impact, finished marketing ${selectedType} for "${shop.name}".
      Shop Category: ${shop.category}.
      Brand Essence: ${shop.description}.
      Campaign Goal: ${campaignGoal || "General Store Promotion"}.
      Design Preset: ${selectedPresetInfo?.name} - ${selectedPresetInfo?.style}.
      Style Level: ${styleLevel}.
      Content Texture: ${contentType}.
      
      CORE MESSAGING TO RENDER:
      - SHOP NAME: "${shop.name}" (Large, Bold, High-Contrast Headline)
      - MAIN HEADLINE: "${mainHeadline || campaignGoal || "SPESIAL UNTUKMU"}"
      - SECONDARY MESSAGE: "${campaignGoal}"
      - FEATURED PRODUCTS & PRICES: ${featuredContext} (Make prices stand out in badges)
      - CALL TO ACTION/INFO: ${platformsContext} ${addressContext}
      - CONTACT: WA ${shop.whatsapp} ${shop.instagram ? `| IG @${shop.instagram.replace('@', '')}` : ''}
      ${products.length > 3 ? `- SECONDARY MENU: ${productsContext.substring(0, 200)}` : ''}
      
      VISUAL DIRECTION:
      ${visualDescription ? `- Specific Visual Context: ${visualDescription}` : ''}
      - Target Layout: ${selectedType} in ${orientation} orientation.
      - Brand Alignment: Ensure the visual style strictly follows the brand essence: ${shop.description}.
      - Indonesian UMKM street-stall aesthetic: Bold backgrounds, high-readability from distance.
      - Strong visual hierarchy. NO chaotic overlapping text.
      - Use professional layout (Header, Main, Footer sections).
      - Style: High resolution, sharp vector-like text rendering, print-shop quality.
      - Background: Related to ${shop.category} but with clear copy space for text.
      - COLORS: ${selectedPreset === 'warung-klasik' ? 'Classic Yellow/Red/Black' : 'Premium branding colors'}.
      ${referenceImage ? '- Use the provided reference image for aesthetic inspiration (colors, composition style).' : ''}
      
      ASPECT RATIO: ${(() => {
        if (selectedType === 'Instagram Post' || selectedType === 'Marketplace') return '1:1';
        if (selectedType === 'Story') return '9:16';
        if (selectedType === 'A4 Poster' || selectedType === 'Flyer') return orientation === 'Portrait' ? '3:4' : '4:3';
        if (selectedType === 'Banner') return orientation === 'Portrait' ? '3:4' : '16:9';
        return '1:1';
      })()}.
      ENSURE ALL TEXT IS FULLY SPELLED OUT AND READABLE. NO GIBBERISH.`;

      const parts: any[] = [{ text: imagePrompt }];
      if (referenceImage) {
        parts.push({
          inlineData: {
            data: referenceImage.data,
            mimeType: referenceImage.type
          }
        });
      }

      const imageResponse = await ai.models.generateContent({
        model: MODELS.image,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: (() => {
              if (selectedType === 'Instagram Post' || selectedType === 'Marketplace') return '1:1';
              if (selectedType === 'Story') return '9:16';
              if (selectedType === 'A4 Poster' || selectedType === 'Flyer') return orientation === 'Portrait' ? '3:4' : '4:3';
              if (selectedType === 'Banner') return orientation === 'Portrait' ? '3:4' : '16:9';
              return '1:1';
            })()
          }
        }
      });

      const imagePart = imageResponse.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (!imagePart?.inlineData?.data) throw new Error("Image generation failed");
      
      const rawUrl = `data:image/png;base64,${imagePart.inlineData.data}`;
      const compressedUrl = await compressImage(rawUrl);

      // 3. Save to Firestore
      const newAsset: Partial<MarketingAsset> = {
        shopId: shop.id,
        type: selectedType,
        title: campaignGoal || `Promo ${shop.name}`,
        description: `Final ${selectedType} for ${shop.name}`,
        imageUrl: compressedUrl,
        style: shop.category as any,
        presetId: selectedPreset,
        productIds: selectedProductIds,
        createdAt: serverTimestamp()
      };

      const path = `shops/${shop.id}/marketing`;
      const docRef = await addDoc(collection(db, path), newAsset).catch(err => handleFirestoreError(err, OperationType.CREATE, path));
      
      if (docRef) {
        setMarketingAssets([{ ...newAsset, id: docRef.id, createdAt: new Date() } as MarketingAsset, ...marketingAssets]);
        toast.success("Design generated successfully!");
      }
      setCampaignGoal('');
      setSelectedProductIds([]);
    } catch (err: any) {
      console.warn("AI design generation failed, falling back to brand stock:", err);
      try {
        const fallbackUrl = getFallbackCatalogCover(shop?.name || "", shop?.category || "");
        
        // Save fallback design to firestore
        const newAsset: Partial<MarketingAsset> = {
          shopId: shop.id,
          type: selectedType,
          title: campaignGoal || `Promo ${shop.name}`,
          description: `Final ${selectedType} for ${shop.name}`,
          imageUrl: fallbackUrl,
          style: shop.category as any,
          presetId: selectedPreset,
          productIds: selectedProductIds,
          createdAt: serverTimestamp()
        };

        const path = `shops/${shop.id}/marketing`;
        const docRef = await addDoc(collection(db, path), newAsset).catch(err2 => handleFirestoreError(err2, OperationType.CREATE, path));
        
        if (docRef) {
          setMarketingAssets([{ ...newAsset, id: docRef.id, createdAt: new Date() } as MarketingAsset, ...marketingAssets]);
          toast.info("Selected a premium brand background template fallback.");
        }
        setCampaignGoal('');
        setSelectedProductIds([]);
      } catch (fallbackErr) {
        toast.error(err.message || "Generation failed. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!shop) return;
    const path = `shops/${shop.id}/marketing`;
    try {
      await deleteDoc(doc(db, path, id)).catch(err => handleFirestoreError(err, OperationType.DELETE, `${path}/${id}`));
      setMarketingAssets(marketingAssets.filter(a => a.id !== id));
      toast.success("Asset deleted");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete");
    }
  };

  const handleDownload = async (asset: MarketingAsset, format: 'png' | 'pdf' | 'svg') => {
    const fileName = `${asset.type.replace(/\s+/g, '_')}_${asset.title.replace(/\s+/g, '_')}`;
    
    try {
      if (!asset.imageUrl) {
        toast.error("No image available for download");
        return;
      }

      toast.loading(`Preparing ${format.toUpperCase()}...`, { id: 'download' });

      if (format === 'png') {
        const link = document.createElement('a');
        link.href = asset.imageUrl;
        link.download = `${fileName}.png`;
        link.click();
        toast.success("Download started", { id: 'download' });
      } else if (format === 'pdf') {
        const pdf = new jsPDF({
          orientation: asset.type.includes('Banner') ? 'l' : 'p',
          unit: 'px'
        });
        
        const img = new Image();
        img.src = asset.imageUrl;
        await new Promise((resolve) => img.onload = resolve);
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (img.height * pdfWidth) / img.width;
        
        pdf.addImage(asset.imageUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${fileName}.pdf`);
        toast.success("PDF exported", { id: 'download' });
      } else if (format === 'svg') {
        // SVG wrapper for the high-res image
        const svgContent = `
          <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100">
            <image href="${asset.imageUrl}" x="0" y="0" width="100" height="100" />
          </svg>
        `;
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.svg`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("SVG exported", { id: 'download' });
      }
    } catch (err) {
      console.error(err);
      toast.error("Export failed", { id: 'download' });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8 pb-20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-heading font-bold italic tracking-tight">{t.marketing_gen}</h1>
            <p className="text-muted-foreground text-xs md:text-sm mt-1">{t.marketing_desc}</p>
          </div>
        </div>

        <div className="flex flex-col gap-10 md:gap-12">
          {/* Controls */}
          <div className="space-y-6">
            <Card className="rounded-[32px] md:rounded-[40px] border-none shadow-xl glass overflow-hidden max-w-4xl mx-auto w-full">
               <div className="p-5 md:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">{t.campaign_goal}</Label>
                      <Input 
                        placeholder="e.g. Grand Opening, Special Discount, or Weekly Promo" 
                        className="rounded-xl md:rounded-2xl h-11 md:h-12 border-primary/20 bg-white/50 focus:bg-white transition-all text-xs md:text-sm"
                        value={campaignGoal}
                        onChange={(e) => setCampaignGoal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Main Headline</Label>
                      <Input 
                        placeholder="e.g. BELI 1 GRATIS 1" 
                        className="rounded-xl md:rounded-2xl h-11 md:h-12 border-primary/20 bg-white/50 focus:bg-white transition-all text-xs md:text-sm"
                        value={mainHeadline}
                        onChange={(e) => setMainHeadline(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60">Output Size (Format)</Label>
                      <div className="flex bg-accent/50 rounded-lg p-0.5 border border-primary/10">
                        <Button 
                          size="sm" 
                          variant={orientation === 'Portrait' ? 'default' : 'ghost'}
                          className={cn("h-6 text-[9px] px-2 rounded-md", orientation === 'Portrait' ? 'shadow-sm' : 'opacity-60')}
                          onClick={() => setOrientation('Portrait')}
                        >
                          Portrait
                        </Button>
                        <Button 
                          size="sm" 
                          variant={orientation === 'Landscape' ? 'default' : 'ghost'}
                          className={cn("h-6 text-[9px] px-2 rounded-md", orientation === 'Landscape' ? 'shadow-sm' : 'opacity-60')}
                          onClick={() => setOrientation('Landscape')}
                        >
                          Landscape
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                       {MARKETING_TYPES.map((m) => (
                         <Button
                           key={m.type}
                           variant={selectedType === m.type ? "default" : "outline"}
                           className={`h-auto py-2.5 md:py-3 px-2 md:px-3 flex flex-col items-center gap-1.5 md:gap-2 rounded-xl md:rounded-2xl transition-all ${
                             selectedType === m.type ? 'border-primary ring-2 ring-primary/20 bg-primary shadow-lg scale-105' : 'hover:border-primary/50'
                           }`}
                           onClick={() => setSelectedType(m.type)}
                         >
                           <m.icon className={`w-4 h-4 md:w-5 md:h-5 ${selectedType === m.type ? 'text-white' : 'text-primary'}`} />
                           <span className="text-[8px] md:text-[10px] font-bold leading-tight uppercase tracking-tighter text-center">{m.type}</span>
                         </Button>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Design Template (Preset)</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                       {DESIGN_PRESETS.map((p) => (
                         <div
                           key={p.id}
                           onClick={() => setSelectedPreset(p.id)}
                           className={cn(
                             "relative aspect-[4/3] rounded-2xl border-2 cursor-pointer overflow-hidden transition-all group",
                             selectedPreset === p.id ? "border-primary ring-2 ring-primary/20 scale-105" : "border-border hover:border-primary/40"
                           )}
                         >
                            <div className={cn("absolute inset-0 opacity-20", p.preview)} />
                            <div className="absolute inset-0 p-3 flex flex-col justify-end bg-gradient-to-t from-black/20 to-transparent">
                               <p className="font-bold text-[10px] md:text-xs uppercase tracking-wider">{p.name}</p>
                            </div>
                            {selectedPreset === p.id && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white shadow-lg">
                                <Check size={12} strokeWidth={4} />
                              </div>
                            )}
                         </div>
                       ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Content Type</Label>
                      <select 
                        className="w-full rounded-xl md:rounded-2xl h-11 md:h-12 border border-primary/20 bg-white/50 focus:bg-white transition-all text-xs md:text-sm px-4 outline-none appearance-none"
                        value={contentType}
                        onChange={(e) => setContentType(e.target.value)}
                      >
                        <option>Static High-Res</option>
                        <option>Dynamic Composition</option>
                        <option>Text-Heavy Informative</option>
                        <option>Visual-First Aesthetic</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Style Level</Label>
                      <select 
                        className="w-full rounded-xl md:rounded-2xl h-11 md:h-12 border border-primary/20 bg-white/50 focus:bg-white transition-all text-xs md:text-sm px-4 outline-none appearance-none"
                        value={styleLevel}
                        onChange={(e) => setStyleLevel(e.target.value)}
                      >
                        <option>Minimalist Clean</option>
                        <option>Professional Balanced</option>
                        <option>High Impact Bold</option>
                        <option>Street Street (Brutalist)</option>
                        <option>Elegant Premium</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Visual Reference (Text)</Label>
                      <Input 
                        placeholder="e.g. Cinematic lighting" 
                        className="rounded-xl md:rounded-2xl h-11 md:h-12 border-primary/20 bg-white/50 focus:bg-white transition-all text-xs md:text-sm"
                        value={visualDescription}
                        onChange={(e) => setVisualDescription(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60 px-1">Visual Reference (Image Upload)</Label>
                    <div 
                         onClick={() => !referenceImage && fileInputRef.current?.click()}
                         className={`relative rounded-xl md:rounded-2xl border-2 border-dashed h-20 md:h-24 transition-all flex flex-col items-center justify-center gap-1.5 md:gap-2 cursor-pointer ${
                            referenceImage ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-white/50'
                         }`}
                      >
                         <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleReferenceUpload}
                         />
                         {referenceImage ? (
                            <div className="flex items-center gap-2 md:gap-3 w-full px-3 md:px-4">
                               <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden border shrink-0">
                                  <img src={`data:image/png;base64,${referenceImage.data}`} className="w-full h-full object-cover" alt="ref" />
                               </div>
                               <div className="flex-1 min-w-0">
                                  <p className="text-[8px] md:text-[10px] uppercase font-black tracking-widest opacity-40">Ref Uploaded</p>
                                  <p className="text-[10px] md:text-xs font-bold truncate">Style Inspiration Active</p>
                               </div>
                               <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  className="rounded-full h-7 w-7 md:h-8 md:w-8 text-red-500 hover:text-red-600 hover:bg-red-50 shrink-0"
                                  onClick={(e) => {
                                     e.stopPropagation();
                                     setReferenceImage(null);
                                  }}
                               >
                                  <X size={14} className="md:size-4" />
                                </Button>
                            </div>
                         ) : (
                            <>
                               <Upload className="w-5 h-5 md:w-6 md:h-6 text-primary/40" />
                               <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-40">Drop style reference</span>
                            </>
                         )}
                      </div>
                    </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <Label className="text-[10px] md:text-sm font-black uppercase tracking-widest opacity-60">{t.select_products}</Label>
                      <Badge variant="outline" className="rounded-lg text-[9px] md:text-[10px]">{selectedProductIds.length} Selected</Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-[160px] md:max-h-[240px] overflow-y-auto p-1 scrollbar-hide">
                       {products.map((p) => (
                         <div 
                           key={p.id}
                           onClick={() => handleProductToggle(p.id)}
                           className={`p-2 md:p-3 rounded-xl md:rounded-2xl border cursor-pointer transition-all flex flex-col gap-1.5 md:gap-2 relative group ${
                             selectedProductIds.includes(p.id) ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border/40 hover:border-primary/30'
                           }`}
                         >
                           <div className="aspect-square rounded-lg md:rounded-xl bg-accent overflow-hidden">
                              {p.imageUrl ? (
                                <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-primary/20"><ImageIcon size={16} className="md:size-5" /></div>
                              )}
                           </div>
                           <p className="text-[8px] md:text-[10px] font-bold truncate uppercase">{p.name}</p>
                           {selectedProductIds.includes(p.id) && (
                             <div className="absolute top-1.5 right-1.5 md:top-2 md:right-2 w-4 h-4 md:w-5 md:h-5 bg-primary rounded-full flex items-center justify-center text-white shadow-lg shrink-0">
                                <Check size={10} className="md:size-3" strokeWidth={4} />
                             </div>
                           )}
                         </div>
                       ))}
                    </div>
                  </div>

                  <Button 
                    className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl bg-primary text-white font-bold text-base md:text-lg shadow-xl cinematic-shadow gap-2 mt-2 md:mt-4 max-w-md mx-auto flex"
                    disabled={isGenerating}
                    onClick={generateBrandAsset}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                        <span className="text-sm md:text-base">Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="text-sm md:text-base">{t.generate_now}</span>
                      </>
                    )}
                  </Button>

                  {isDemo && (
                    <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex flex-col gap-1.5 text-left max-w-md mx-auto w-full">
                      <span className="text-[10px] font-black tracking-widest text-amber-600 uppercase">🔒 DEMO MODE LIMITATIONS</span>
                      <p className="text-[10px] text-amber-700 font-semibold leading-relaxed">
                        {language === 'id' 
                          ? "Dalam mode demo, aset desain hasil kustomisasi hanya disimpan dalam browser sementara. Masuk dengan Google dulu untuk mengaktifkan Cloud Sync permanen & fitur marketing tak terbatas!"
                          : "In demo mode, custom generated design assets are transiently saved in-browser. Connect with Google to permanently log designs onto your Cloud collection!"}
                      </p>
                    </div>
                  )}
               </div>
            </Card>

            <div className="p-4 md:p-6 bg-primary/5 rounded-[24px] md:rounded-[32px] border border-primary/20 border-dashed max-w-4xl mx-auto w-full">
               <div className="flex gap-3 md:gap-4 items-center justify-center">
                  <AlertCircle className="text-primary w-5 h-5 md:w-6 md:h-6 flex-shrink-0" />
                  <p className="text-[10px] md:text-sm text-center text-muted-foreground leading-relaxed">
                    <span className="font-bold text-foreground">Pro Tip:</span> Our system automatically optimizes for UMKM street-stall readability and bold print-ready aesthetics.
                  </p>
               </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="space-y-6 md:space-y-8">
            <div className="flex items-center gap-3 md:gap-4 px-2">
              <h2 className="text-xl md:text-3xl font-bold font-heading">{t.marketing_materials}</h2>
              <Badge variant="outline" className="px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold">{marketingAssets.length} Assets</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              <AnimatePresence mode="popLayout">
                {isFetching ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="aspect-[4/5] rounded-[32px] md:rounded-[44px] bg-accent/50 animate-pulse" />
                  ))
                ) : marketingAssets.length > 0 ? (
                  marketingAssets.map((asset, i) => (
                    <motion.div
                      key={asset.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card 
                        className="rounded-[32px] md:rounded-[44px] border-none shadow-lg hover:shadow-2xl transition-all overflow-hidden group glass h-full"
                      >
                        <div className={`relative ${asset.type.includes('Banner') ? 'aspect-video' : asset.type.includes('Social') ? 'aspect-square' : 'aspect-[3/4]'} bg-accent`}>
                            <img 
                              src={asset.imageUrl} 
                              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                              alt={asset.title} 
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-4 right-4 flex gap-2 z-50 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0" onClick={(e) => e.stopPropagation()}>
                               <Button 
                                 size="icon" 
                                 variant="secondary"
                                 className="rounded-xl h-10 w-10 bg-white/90 hover:bg-white backdrop-blur-md border border-white/20 shadow-2xl text-foreground"
                                 onClick={() => handleDownload(asset, 'png')}
                                 title="Download Image"
                               >
                                  <Download className="size-5" />
                               </Button>
                               <Button 
                                 size="icon" 
                                 variant="destructive"
                                 className="rounded-xl h-10 w-10 shadow-2xl"
                                 onClick={() => handleDelete(asset.id)}
                                 title="Delete Asset"
                               >
                                  <Trash2 className="size-5" />
                               </Button>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 p-4 md:p-8 flex flex-col justify-end">
                              <div className="space-y-1 md:space-y-2">
                                <div className="flex flex-wrap gap-2">
                                   <Badge className="bg-primary text-white border-none text-[8px] md:text-[10px]">{asset.type}</Badge>
                                   {asset.presetId && (
                                     <Badge variant="outline" className="text-white border-white/40 text-[8px] md:text-[10px] bg-white/10 backdrop-blur-sm">
                                       {DESIGN_PRESETS.find(p => p.id === asset.presetId)?.name || asset.presetId}
                                     </Badge>
                                   )}
                                </div>
                                <h3 className="text-lg md:text-2xl font-bold text-white line-clamp-2">{asset.title}</h3>
                              </div>
                            </div>
                         </div>
                        <CardContent className="p-4 md:p-6">
                           <div className="flex items-center justify-between gap-3">
                              <div className="space-y-0.5 md:space-y-1 min-w-0">
                                <p className="font-bold text-sm md:text-lg truncate">{asset.title}</p>
                                <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-40">{asset.type}</p>
                              </div>
                               <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground shrink-0" />
                           </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full border-4 border-dashed border-accent rounded-[32px] md:rounded-[44px] p-10 md:p-20 text-center space-y-4 md:space-y-6">
                    <div className="w-16 h-16 md:w-24 md:h-24 bg-accent rounded-[24px] md:rounded-[32px] mx-auto flex items-center justify-center text-muted-foreground">
                      <Wand2 className="w-8 h-8 md:w-12 md:h-12" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl md:text-2xl font-bold italic">Ready to blast your sales?</h3>
                      <p className="text-xs md:text-sm text-muted-foreground max-w-xs mx-auto">Input your goal and select products to generate professional promotional material.</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {cropSource && (
        <ImageCropper 
          image={cropSource}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropSource(null)}
        />
      )}
    </DashboardLayout>
  );
}
