import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Printer, 
  Sparkles,
  Settings,
  Eye,
  FileText,
  Share2,
  QrCode,
  Copy,
  ExternalLink,
  Sun,
  Moon,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BookletRenderer from '@/components/BookletRenderer';
import { Catalog, DesignStyle } from '@/types';
import { calculateCatalogPages } from '@/lib/catalogUtils';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { toast } from 'sonner';
import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import { QRCodeSVG } from 'qrcode.react';

export default function PreviewPage() {
  const { catalogId } = useParams();
  const { shop, products, catalogs, user } = useStore();
  const isDemo = user?.email === 'demo@brandin.com';
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile' | 'print'>('desktop');
  const [style, setStyle] = useState<DesignStyle>('Modern Catalog');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [isLoading, setIsLoading] = useState(true);
  const [exportPageIndex, setExportPageIndex] = useState<number | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    // 1. Try to find the catalog in local Zustand store list first
    const localCatalog = catalogs.find(c => c.id === catalogId);
    if (localCatalog) {
      setCatalog(localCatalog);
      if (localCatalog.style) setStyle(localCatalog.style as DesignStyle);
      if (localCatalog.themeMode) setThemeMode(localCatalog.themeMode as 'light' | 'dark');
      setIsLoading(false);
      return;
    }

    // 2. Fall back to fetching from Firestore if we can't find it locally
    const fetchCatalog = async () => {
      if (!shop || !catalogId || !db) {
        setIsLoading(false);
        return;
      }
      try {
        const docRef = doc(db, `shops/${shop.id}/catalogs`, catalogId);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setCatalog({ id: snap.id, ...snap.data() } as Catalog);
          if (snap.data().style) setStyle(snap.data().style as DesignStyle);
          if (snap.data().themeMode) setThemeMode(snap.data().themeMode as 'light' | 'dark');
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load catalog.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCatalog();
  }, [shop, catalogId, catalogs]);

  const handleStyleChange = async (newStyle: DesignStyle) => {
    setStyle(newStyle);
    
    // Check if running in local sandbox fallback or demo mode
    if ((shop as any)?.isLocalFallback || user?.uid === 'demo-user-123' || !db) {
      const { catalogs: currentCatalogs, setCatalogs } = useStore.getState();
      const updated = currentCatalogs.map(c => 
        c.id === catalogId ? { ...c, style: newStyle } : c
      );
      setCatalogs(updated);
      toast.success('Style preset changed locally');
      return;
    }

    if (!shop || !catalogId || !db) return;
    try {
      await updateDoc(doc(db, `shops/${shop.id}/catalogs`, catalogId), {
        style: newStyle
      });
    } catch (e) {}
  };

  const handleThemeModeChange = async (newThemeMode: 'light' | 'dark') => {
    setThemeMode(newThemeMode);
    
    // Check if running in local sandbox fallback or demo mode
    if ((shop as any)?.isLocalFallback || user?.uid === 'demo-user-123' || !db) {
      const { catalogs: currentCatalogs, setCatalogs } = useStore.getState();
      const updated = currentCatalogs.map(c => 
        c.id === catalogId ? { ...c, themeMode: newThemeMode } : c
      );
      setCatalogs(updated);
      toast.success(`Theme mode changed to ${newThemeMode} locally`);
      return;
    }

    if (!shop || !catalogId || !db) return;
    try {
      await updateDoc(doc(db, `shops/${shop.id}/catalogs`, catalogId), {
        themeMode: newThemeMode
      });
      toast.success(`Theme mode changed to ${newThemeMode}`);
    } catch (e) {}
  };

  const [isExporting, setIsExporting] = useState(false);

  const getPublicUrl = () => {
    const origin = window.location.origin;
    const styleQuery = `?style=${encodeURIComponent(style)}&themeMode=${themeMode}`;
    if (origin.includes('ais-dev-')) {
       return origin.replace('ais-dev-', 'ais-pre-') + `/catalog/${shop?.id}/${catalogId}${styleQuery}`;
    }
    return `${origin}/catalog/${shop?.id}/${catalogId}${styleQuery}`;
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('catalog-preview-container');
    if (!catalog || !shop) return;

    const originalPage = currentPage;
    setIsExporting(true);
    
    toast.info("Initializing multi-page render engine...", { id: 'export-progress' });

    try {
      // Correctly calculate pages based on actual style and product distribution
      const pages = calculateCatalogPages(catalog, products, style);
      const totalPagesCount = pages.length;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: catalog.pageSize === 'Square' ? [210, 210] : 
                catalog.pageSize === 'A5' ? 'a5' : 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < totalPagesCount; i++) {
        setExportPageIndex(i);
        toast.info(`Capturing page ${i + 1} of ${totalPagesCount}...`, { id: 'export-progress' });

        // Wait for render to stabilize in the hidden container
        await new Promise(resolve => setTimeout(resolve, 1500));

        const captureElement = document.getElementById('export-capture-target');
        if (!captureElement) throw new Error("Export target not found");

        const dataUrl = await toJpeg(captureElement, { 
          quality: 0.95,
          backgroundColor: '#ffffff',
          pixelRatio: 3, // Higher quality
        });

        if (i > 0) pdf.addPage();
        pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      }

      pdf.save(`${catalog.name || 'Catalog'}.pdf`);
      toast.success("PDF exported successfully!", { id: 'export-progress' });
    } catch (err) {
      console.error(err);
      toast.error("Failed during export render phase.");
    } finally {
      setExportPageIndex(null);
      setIsExporting(false);
    }
  };

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setIsProcessing(true);
    const timer = setTimeout(() => setIsProcessing(false), 800);
    return () => clearTimeout(timer);
  }, [currentPage, style]);

  const PhotoBoothUI = () => (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 sm:p-10">
      {/* Viewport Corners */}
      <div className="absolute top-10 left-10 w-20 h-20 border-t-2 border-l-2 border-primary/40 rounded-tl-3xl" />
      <div className="absolute top-10 right-10 w-20 h-20 border-t-2 border-r-2 border-primary/40 rounded-tr-3xl" />
      <div className="absolute bottom-10 left-10 w-20 h-20 border-b-2 border-l-2 border-primary/40 rounded-bl-3xl" />
      <div className="absolute bottom-10 right-10 w-20 h-20 border-b-2 border-r-2 border-primary/40 rounded-br-3xl" />

      {/* Center Focus */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 flex items-center justify-center">
         <div className="w-4 h-4 border-2 border-white/20 rounded-full" />
         <div className="absolute w-[1px] h-8 bg-white/10 top-0" />
         <div className="absolute w-[1px] h-8 bg-white/10 bottom-0" />
         <div className="absolute w-8 h-[1px] bg-white/10 left-0" />
         <div className="absolute w-8 h-[1px] bg-white/10 right-0" />
      </div>

      {/* Metadata Displays */}
      <div className="flex justify-between items-start font-mono text-[9px] uppercase tracking-widest text-[#F27D26] mix-blend-difference">
         <div className="space-y-1 bg-black/20 backdrop-blur-md p-4 rounded-xl border border-white/5">
            <p>ISO: 400</p>
            <p>F: 2.8</p>
            <p>S: 1/125</p>
         </div>
         <div className="bg-black/20 backdrop-blur-md p-4 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            <p>Rec: {catalog?.name?.slice(0, 15)}...</p>
         </div>
      </div>

      <div className="flex justify-between items-end font-mono text-[9px] uppercase tracking-widest text-primary/60">
         <div className="space-y-1 bg-black/20 backdrop-blur-md p-4 rounded-xl border border-white/5">
            <p>Engine: Lux-Design-v4</p>
            <p>Quality: {isProcessing ? 'Processing...' : 'Extreme High'}</p>
         </div>
         <div className="bg-black/20 backdrop-blur-md p-4 rounded-xl border border-white/5 space-y-1 text-right">
            <p>{currentPage + 1} / {(catalog?.sections?.length || 0) + 2}</p>
            <p>Est: 2026.05.12</p>
         </div>
      </div>
    </div>
  );

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><p className="font-heading italic animate-pulse">Loading design...</p></div>;
  if (!catalog) return <div className="h-screen flex items-center justify-center bg-background"><p>Catalog not found.</p></div>;

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex flex-col selection:bg-primary/30">
      {/* Hidden Export Engine - High Precision Anchor */}
      <div className="fixed -left-[10000px] top-0 pointer-events-none opacity-0 overflow-hidden" aria-hidden="true">
        {exportPageIndex !== null && (
          <div 
            id="export-capture-target"
            className={`${
              catalog.pageSize === 'Square' ? 'w-[800px] h-[800px]' : 
              catalog.pageSize === 'A5' ? 'w-[420px] h-[595px]' : // A5 ratio at 72dpi roughly
              'w-[794px] h-[1123px]' // A4 at 96dpi
            } bg-white flex items-center justify-center`}
          >
             <div className="w-full h-full">
               <BookletRenderer 
                  catalog={catalog} 
                  products={products}
                  pageIndex={exportPageIndex}
                  style={style}
                  isExporting={true}
                  themeMode={themeMode}
               />
             </div>
          </div>
        )}
      </div>

      {/* Top Bar Navigation */}
      <header className="h-20 bg-black/80 backdrop-blur-xl border-b border-white/5 px-8 flex items-center justify-between z-50">
        <div className="flex items-center gap-4 text-white">
          <Button variant="ghost" size="icon" onClick={() => navigate('/manage-catalog')} className="rounded-full border border-white/10 hover:bg-white/5 text-white">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-heading font-bold italic text-xl text-white">{catalog.name}</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Catalog Presentation System</p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-white/5 p-1 rounded-full border border-white/5">
           <Button 
             variant={viewMode === 'desktop' ? 'default' : 'ghost'} 
             size="sm" 
             onClick={() => setViewMode('desktop')} 
             className={`rounded-full gap-2 ${viewMode === 'desktop' ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
           >
              <Eye className="w-4 h-4" /> Viewport
           </Button>
           <Button 
             variant={viewMode === 'print' ? 'default' : 'ghost'} 
             size="sm" 
             onClick={() => setViewMode('print')} 
             className={`rounded-full gap-2 ${viewMode === 'print' ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
           >
              <Printer className="w-4 h-4" /> Print
           </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button
             variant="outline"
             size="icon"
             onClick={() => handleThemeModeChange(themeMode === 'light' ? 'dark' : 'light')}
             className="rounded-full border-white/10 hover:bg-white/5 text-white/80 h-10 w-10 flex items-center justify-center shrink-0"
             title={`Switch to ${themeMode === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {themeMode === 'light' ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-yellow-400" />}
          </Button>
          <Button 
             variant="outline"
             onClick={() => setShowShareModal(true)}
             className="rounded-full gap-2 border-primary/30 hover:bg-primary/10 text-primary"
          >
            <QrCode className="w-4 h-4 text-primary" />
            Live Share
          </Button>
          <Button 
             onClick={handleExportPDF}
             disabled={isExporting}
             className="rounded-full gap-2 bg-primary text-white shadow-[0_0_20px_rgba(242,125,38,0.3)] hover:scale-105 transition-transform"
          >
            {isExporting ? <Download className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            Render High-Res
          </Button>
        </div>
      </header>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowShareModal(false)}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="w-full max-w-md bg-[#1A1A1A] border border-white/10 rounded-[40px] shadow-2xl relative overflow-hidden"
            >
               <div className="p-8 pb-4 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-3xl bg-primary/20 flex items-center justify-center text-primary mb-6">
                     <QrCode className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-heading font-bold italic text-white mb-2">Share Live Catalog</h2>
                  <p className="text-white/40 text-sm">Customers can scan this code to view your digital menu instantly.</p>
                  
                  {window.location.hostname.includes('ais-dev') && (
                    <div className="mt-4 px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[10px] text-orange-400 font-bold uppercase tracking-wider">
                      Note: You are in Dev Mode. Use the "Shared App URL" from AI Studio for public access.
                    </div>
                  )}
               </div>

                <div className="px-8 pb-8 space-y-6">
                  {shop?.id && catalogId ? (
                    <>
                      <div className="bg-white p-6 rounded-[32px] shadow-inner flex flex-col items-center justify-center gap-4">
                         <QRCodeSVG 
                            id="share-qr-code"
                            value={getPublicUrl()}
                            size={200}
                            level="H"
                            includeMargin={true}
                         />
                         <div className="px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                            <span className="text-[10px] font-black tracking-widest text-primary uppercase">Scan for Live Menu</span>
                         </div>
                      </div>

                      <div className="space-y-3">
                         <p className="text-[10px] font-black tracking-[0.2em] text-white/20 uppercase ml-2">Public Link</p>
                         <div className="flex gap-2">
                            <div className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl px-4 flex items-center text-xs text-white/60 font-mono truncate">
                               {getPublicUrl()}
                            </div>
                            <Button 
                               variant="outline" 
                               className="h-12 w-12 rounded-2xl border-white/10 hover:bg-white/5 text-white"
                               onClick={() => {
                                 navigator.clipboard.writeText(getPublicUrl());
                                 toast.success("Link copied!");
                               }}
                            >
                               <Copy className="w-5 h-5" />
                            </Button>
                            <Button 
                               variant="outline" 
                               className="h-12 w-12 rounded-2xl border-white/10 hover:bg-white/5 text-white"
                               onClick={() => window.open(getPublicUrl(), '_blank')}
                            >
                               <ExternalLink className="w-5 h-5" />
                            </Button>
                         </div>
                      </div>
                    </>
                  ) : (
                    <div className="h-40 flex items-center justify-center text-white/40 italic">
                      Preparing your live link...
                    </div>
                  )}

                  <Button 
                    className="w-full h-14 rounded-2xl bg-primary text-white font-bold gap-2"
                    onClick={() => {
                       const svg = document.getElementById('share-qr-code') as unknown as SVGSVGElement | null;
                       if (svg) {
                          const svgData = new XMLSerializer().serializeToString(svg);
                          const canvas = document.createElement("canvas");
                          canvas.width = 1000;
                          canvas.height = 1000;
                          const ctx = canvas.getContext("2d");
                          const img = new Image();
                          img.onload = () => {
                             if (ctx) {
                               ctx.fillStyle = "white";
                               ctx.fillRect(0, 0, 1000, 1000);
                               ctx.drawImage(img, 50, 50, 900, 900);
                               const pngUrl = canvas.toDataURL("image/png");
                               const downloadLink = document.createElement("a");
                               downloadLink.href = pngUrl;
                               downloadLink.download = `QR_${catalog?.name}.png`;
                               document.body.appendChild(downloadLink);
                               downloadLink.click();
                               document.body.removeChild(downloadLink);
                             }
                          };
                          img.src = "data:image/svg+xml;base64," + btoa(svgData);
                       }
                    }}
                  >
                    <Download className="w-5 h-5" />
                    Download QR Image
                  </Button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden">
        {/* Style Selector Sidebar */}
        <aside className="w-80 bg-black border-r border-white/5 p-8 overflow-y-auto hidden xl:block">
           <div className="flex items-center gap-2 mb-6">
              <Sparkles className="text-primary w-5 h-5" />
              <h2 className="font-heading font-bold italic text-lg text-white">Visual Presets</h2>
           </div>

           {/* Real-time Live Link Card */}
           <div className="mb-6 p-5 bg-white/[0.02] border border-white/10 rounded-[28px] space-y-4">
             <div className="flex items-center justify-between">
               <span className="text-[10px] font-black uppercase tracking-wider text-primary">Live Preview Link</span>
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             </div>
             <div className="space-y-1.5">
               <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Preset Live Dynamic Link</div>
               <div className="w-full text-[11px] font-mono whitespace-nowrap overflow-hidden text-ellipsis bg-black/60 px-3 py-2 rounded-2xl text-white/70 border border-white/5" title={getPublicUrl()}>
                 {getPublicUrl()}
               </div>
             </div>
             <div className="flex gap-2">
               <Button
                 variant="outline"
                 size="sm"
                 onClick={() => {
                   navigator.clipboard.writeText(getPublicUrl());
                   toast.success("Live preset link copied!");
                 }}
                 className="flex-1 rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-white text-xs h-9 font-bold"
               >
                 <Copy className="w-3.5 h-3.5 mr-1.5 text-primary" />
                 Copy Link
               </Button>
               <Button
                 variant="outline"
                 size="sm"
                 onClick={() => window.open(getPublicUrl(), '_blank')}
                 className="rounded-2xl border-white/10 hover:bg-white/10 text-white p-0 w-9 h-9 flex items-center justify-center shrink-0"
                 title="Open Live Menu"
               >
                 <ExternalLink className="w-3.5 h-3.5 text-primary" />
               </Button>
             </div>

             {isDemo && (
               <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex flex-col gap-2">
                 <div className="flex items-center gap-1.5 text-amber-500 font-bold text-[10px] uppercase tracking-wider">
                   <AlertTriangle className="w-3.5 h-3.5 stroke-[2.5]" />
                   🔒 DEMO MODE LIMITATION
                 </div>
                 <p className="text-[10px] text-amber-200/80 leading-normal">
                   {useStore.getState().language === 'id' 
                     ? "Jika dibuka di HP atau browser lain, link ini akan menampilkan menu kopi default. Masuk dengan Google untuk mengaktifkan sinkronisasi database cloud & link Dynamic live secara permanen!" 
                     : "If opened on another device/browser, this link will default to default coffee demo data. Sign in with Google to permanently unlock cloud database sync!"}
                 </p>
                 <button 
                   onClick={async () => {
                     if (auth) {
                       await auth.signOut();
                     }
                     useStore.getState().setUser(null);
                     navigate('/login');
                   }}
                   className="text-left text-[10px] font-black text-white hover:text-primary transition-colors underline decoration-dotted mt-1.5 self-start animate-pulse"
                 >
                   {useStore.getState().language === 'id' ? 'Login ke Akun untuk Unlock →' : 'Sign In to Unlock →'}
                 </button>
               </div>
             )}
           </div>

           {/* Premium Theme Mode Switcher */}
           <div className="mb-8 p-1 bg-white/[0.03] rounded-full border border-white/5 flex gap-1">
             <button
               onClick={() => handleThemeModeChange('light')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all duration-300 ${
                 themeMode === 'light'
                   ? 'bg-white text-black shadow-lg scale-[1.02]'
                   : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
               }`}
             >
               <Sun className="w-3.5 h-3.5" />
               Light
             </button>
             <button
               onClick={() => handleThemeModeChange('dark')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all duration-300 ${
                 themeMode === 'dark'
                   ? 'bg-zinc-800 text-white shadow-lg scale-[1.02]'
                   : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
               }`}
             >
               <Moon className="w-3.5 h-3.5" />
               Dark
             </button>
           </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Minimal Text Menu', color: '#FFFFFF', tag: 'CLEAN', image: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=400&q=80' },
                { name: 'Editorial Magazine', color: '#FF3333', tag: 'BOLD', image: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=400&q=80' },
                { name: 'Street Food Poster', color: '#FCD34D', tag: 'VIBRANT', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80' },
                { name: 'Luxury Fine Dining', color: '#D4AF37', tag: 'ELITE', image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=400&q=80' },
                { name: 'Minimalist Light Dining', color: '#F8F5F2', tag: 'AURA', image: 'https://images.unsplash.com/photo-1550966841-3ee4ad6b1074?auto=format&fit=crop&w=400&q=80' },
                { name: 'Japanese Izakaya', color: '#EDE0C8', tag: 'TRAD', image: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?auto=format&fit=crop&w=400&q=80' },
                { name: 'Modern Catalog', color: '#3B82F6', tag: 'SMART', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80' },
                { name: 'Retro Warung', color: '#F9EFDB', tag: 'CLASSIC', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80' },
                { name: 'Classic Bistro', color: '#8B0000', tag: 'TIMEL', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=400&q=80' },
                { name: 'Minimalist Nordic', color: '#5C7285', tag: 'PURE', image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=400&q=80' },
                { name: 'Rustic Farmhouse', color: '#6B8E23', tag: 'ORGAN', image: 'https://images.unsplash.com/photo-1505935428862-770b6f24f629?auto=format&fit=crop&w=400&q=80' },
                { name: 'Futuristic Cyberpunk', color: '#00FF41', tag: 'NEON', image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=400&q=80' },
                { name: 'Swiss Bauhaus', color: '#000000', tag: 'GRID', image: 'https://images.unsplash.com/photo-1513506489625-7ec7943f663f?auto=format&fit=crop&w=400&q=80' },
                { name: 'Tropical Botanical', color: '#1E3F31', tag: 'NATURE', image: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=400&q=80' },
                { name: 'Pop Art Bold', color: '#FF00FF', tag: 'POP', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80' },
                { name: 'Tomoro Modern', color: '#F27D26', tag: 'CAFE', image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=400&q=80' }
              ].map((s) => (
                <button
                  key={s.name}
                  onClick={() => handleStyleChange(s.name as DesignStyle)}
                  className={`relative flex flex-col items-start p-2 sm:p-2.5 rounded-[28px] border-[1.5px] text-left overflow-hidden group/btn transition-all duration-500 ease-out ${
                    style === s.name 
                    ? 'border-primary/60 bg-primary/10 shadow-[0_15px_30px_-5px_rgba(242,125,38,0.4)] z-10 scale-[1.03] ring-1 ring-primary/20' 
                    : 'border-white/5 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.08] hover:translate-y-[-2px] hover:shadow-[0_10px_20px_rgba(0,0,0,0.4)]'
                  }`}
                >
                  <div 
                    className="w-full aspect-[4/3] sm:aspect-square rounded-[20px] mb-3 relative overflow-hidden bg-zinc-900 border border-white/5 shadow-inner"
                    style={{ backgroundColor: `${s.color}10` }}
                  >
                    <img 
                      src={s.image.split('?')[0] + '?w=400&h=400&fit=crop'} 
                      alt={s.name}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out ${
                        style === s.name ? 'opacity-100 scale-105 filter saturate-[1.2]' : 'opacity-60 grayscale-[40%] group-hover/btn:opacity-100 group-hover/btn:scale-110 group-hover/btn:grayscale-0 group-hover/btn:rotate-1'
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&h=400&fit=crop`;
                      }}
                    />
                    <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-black/20 via-transparent to-black/90 z-10" />
                    
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/10 z-20 shadow-lg">
                       <span className="text-[7px] font-black tracking-[0.2em] text-white/90 uppercase">{s.tag}</span>
                    </div>
                  </div>
                  
                  <div className="px-1.5 pb-1 w-full space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-heading font-black italic tracking-tighter text-[10px] sm:text-[11px] leading-tight truncate ${style === s.name ? 'text-white' : 'text-white/60 group-hover/btn:text-white/90'}`}>
                        {s.name}
                      </p>
                      {style === s.name && (
                        <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#F27D26]" />
                      )}
                    </div>
                    <div className={`h-[1.5px] rounded-full transition-all duration-500 ${style === s.name ? 'bg-primary w-full' : 'bg-white/10 w-4 group-hover/btn:w-8 group-hover/btn:bg-white/30'}`} />
                  </div>
                </button>
              ))}
            </div>
        </aside>

        {/* Preview Area */}
        <main className="flex-1 overflow-hidden flex flex-col p-8 items-center justify-center relative bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
           <PhotoBoothUI />
           
           <div className="absolute top-10 left-1/2 -translate-x-1/2 z-30">
              <div className="px-6 py-2 bg-black/60 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl flex items-center gap-6 text-white">
                 <button 
                   onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                   disabled={currentPage === 0}
                   className="disabled:opacity-20 transition-opacity hover:text-primary"
                 >
                    <ChevronLeft className="w-8 h-8" />
                 </button>
                 <div className="flex flex-col items-center min-w-[5rem]">
                    <span className="font-black text-xl tabular-nums leading-none">
                       {currentPage + 1}
                    </span>
                    <span className="text-[8px] uppercase tracking-widest font-black opacity-40">FRAME</span>
                 </div>
                 <button 
                   onClick={() => setCurrentPage(p => p + 1)}
                   className="disabled:opacity-20 transition-opacity hover:text-primary"
                 >
                    <ChevronRight className="w-8 h-8" />
                 </button>
              </div>
           </div>

           <div 
             id="catalog-capture-stable"
             className={`transition-all duration-700 ease-in-out ${
             viewMode === 'desktop' ? 'w-full max-w-4xl h-[85%]' : 
             viewMode === 'mobile' ? 'w-[320px] h-[580px] rounded-[3rem] ring-[12px] ring-black border-[4px] border-white/10' :
             'w-[595px] h-[842px]' // A4 ratio
           } relative p-4 group z-10`}>
              <AnimatePresence mode={isExporting ? 'sync' : 'wait'}>
                 <motion.div 
                    key={`${currentPage}-${style}-${themeMode}`}
                    initial={isExporting ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : { opacity: 0, scale: 0.95, filter: 'blur(20px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={isExporting ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : { opacity: 0, scale: 1.05, filter: 'blur(20px)' }}
                    transition={{ duration: isExporting ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full glass rounded-3xl overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] flex items-center justify-center relative"
                 >
                    <BookletRenderer 
                       catalog={catalog} 
                       products={products}
                       pageIndex={currentPage}
                       style={style}
                       onPageCount={(count) => {}}
                       isExporting={isExporting}
                       themeMode={themeMode}
                    />
                    
                    {/* Flash Effect */}
                    <AnimatePresence>
                      {isProcessing && (
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           exit={{ opacity: 0 }}
                           className="absolute inset-0 bg-white z-[60] pointer-events-none"
                         />
                      )}
                    </AnimatePresence>
                 </motion.div>
              </AnimatePresence>

              {/* Page Nav Arrows */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-[70%] hidden lg:flex flex-col gap-4">
                 <Button 
                   size="icon" 
                   onClick={() => setCurrentPage(p => p + 1)}
                   className="h-16 w-16 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white hover:bg-primary shadow-2xl transition-all hover:scale-110"
                 >
                    <ChevronRight className="w-10 h-10" />
                 </Button>
              </div>
              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-[70%] hidden lg:flex flex-col gap-4">
                 <Button 
                   size="icon" 
                   disabled={currentPage === 0}
                   onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                   className="h-16 w-16 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white hover:bg-primary shadow-2xl transition-all hover:scale-110 disabled:hidden"
                 >
                    <ChevronLeft className="w-10 h-10" />
                 </Button>
              </div>
           </div>

           {/* Status Bar */}
           <div className="absolute bottom-10 left-12 right-12 flex justify-between items-center z-30">
              <motion.div 
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="flex items-center gap-4 bg-black/40 backdrop-blur-xl p-3 rounded-2xl border border-white/5"
              >
                 <div className="px-2 py-1 bg-primary/20 text-primary rounded-md text-[8px] font-black tracking-widest uppercase">Live View</div>
                 <span className="text-[10px] font-mono text-white/60 tracking-wider">SECURE LINK ESTABLISHED</span>
              </motion.div>
              
              <motion.div 
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="flex items-center gap-6"
              >
                 <div className="flex flex-col items-end">
                    <span className="text-[8px] font-black uppercase text-white/40 tracking-widest">Shutter Sync</span>
                    <span className="text-xs font-mono text-primary">AUTHORIZED</span>
                 </div>
                 <div className="w-12 h-12 rounded-full border-2 border-white/10 flex items-center justify-center p-1">
                    <div className="w-full h-full rounded-full bg-primary/20 flex items-center justify-center">
                       <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                 </div>
              </motion.div>
           </div>
        </main>
      </div>
    </div>
  );
}
