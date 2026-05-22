import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Catalog, Product, Shop, DesignStyle } from '@/types';
import BookletRenderer from '@/components/BookletRenderer';
import { motion } from 'framer-motion';
import { Share2, ExternalLink, Instagram, Phone, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';

export default function PublicCatalogPage() {
  const { shopId, catalogId } = useParams();
  const [searchParams] = useSearchParams();
  const styleParam = searchParams.get('style');
  const themeModeParam = searchParams.get('themeMode');

  const [shop, setShop] = useState<Shop | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      if (!shopId || !catalogId) {
        setIsLoading(false);
        return;
      }

      // 1. Check if we have matching shop/catalog in local Zustand store first (same browser session/sandbox)
      const storeState = useStore.getState();
      if (storeState.shop && storeState.shop.id === shopId) {
        const matchedCatalog = storeState.catalogs.find(c => c.id === catalogId);
        if (matchedCatalog) {
          setShop(storeState.shop);
          setCatalog(matchedCatalog);
          setProducts(storeState.products);
          setIsLoading(false);
          return;
        }
      }

      // 2. Check if this is a demo shop or catalog ID request
      if (shopId.includes('demo') || catalogId.includes('demo') || shopId.includes('local') || catalogId.includes('local')) {
        const { getDemoShop, getDemoCatalog, getDemoProducts } = await import('@/lib/demoHelper');
        setShop(getDemoShop());
        setCatalog(getDemoCatalog() as any);
        setProducts(getDemoProducts());
        setIsLoading(false);
        return;
      }

      if (!db) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch Shop
        const shopRef = doc(db, 'shops', shopId);
        const shopSnap = await getDoc(shopRef);
        if (!shopSnap.exists()) {
          setIsLoading(false);
          return;
        }
        const shopData = { id: shopSnap.id, ...shopSnap.data() } as Shop;
        setShop(shopData);

        // Fetch Catalog
        const catalogRef = doc(db, `shops/${shopId}/catalogs`, catalogId);
        const catalogSnap = await getDoc(catalogRef);
        if (!catalogSnap.exists()) {
          setIsLoading(false);
          return;
        }
        setCatalog({ id: catalogSnap.id, ...catalogSnap.data() } as Catalog);

        // Fetch Products
        const productsRef = collection(db, `shops/${shopId}/products`);
        const productsSnap = await getDocs(productsRef);
        const productsData = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        setProducts(productsData);

      } catch (err) {
        console.error(err);
        toast.error("Failed to load catalog.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [shopId, catalogId]);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: catalog?.name || 'Digital Menu',
          text: `Check out ${shop?.name}'s catalog!`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
      }
    } catch (err) {}
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1A1A1A]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="font-heading italic text-white/60">Opening Menu...</p>
        </div>
      </div>
    );
  }

  if (!shop || !catalog) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1A1A1A] p-8 text-center text-white">
        <div className="space-y-4">
          <h1 className="text-2xl font-bold font-heading italic">Oops! Menu not found.</h1>
          <p className="text-white/60 max-w-xs mx-auto">The link might be expired or the shop is currently unavailable.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex flex-col text-white">
      {/* Mini Header */}
      <header className="h-16 bg-black/40 backdrop-blur-xl border-b border-white/5 px-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          {shop.logoUrl ? (
            <img src={shop.logoUrl} alt={shop.name} className="w-8 h-8 rounded-lg object-cover border border-white/10" />
          ) : (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold italic">
               {shop.name[0]}
            </div>
          )}
          <div>
            <h1 className="font-heading font-black italic text-sm leading-none">{shop.name}</h1>
            <p className="text-[8px] text-white/40 uppercase tracking-widest font-bold mt-1">Digital Catalog</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleShare} className="rounded-full text-white/60 hover:text-white">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 flex flex-col items-center p-0 relative bg-[#070707] overflow-y-auto">
        <div className="w-full max-w-[1600px] flex flex-col gap-12 py-12 px-0 sm:px-6 z-10">
          <div className="w-full flex flex-col gap-16 sm:gap-32">
            {/* We map through a large enough number or determine the count of pages. 
                But it's better to render BookletRenderer once with a "scrolling" mode if possible, 
                or just render all pages sequentially. 
                Since BookletRenderer is optimized for single pages, let's render it for each index. */}
            {Array.from({ length: totalPages || 10 }).map((_, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-full min-h-[80vh] bg-white sm:rounded-[32px] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] relative"
              >
                <BookletRenderer
                  catalog={catalog}
                  products={products}
                  pageIndex={idx}
                  style={(styleParam || catalog.style) as DesignStyle || 'Modern Catalog'}
                  themeMode={(themeModeParam as 'light' | 'dark') || catalog.themeMode || 'light'}
                  shop={shop}
                  onPageCount={(count) => {
                    if (totalPages !== count) setTotalPages(count);
                  }}
                />
              </motion.div>
            )).slice(0, totalPages || 1)}
          </div>
        </div>
        
        {/* Ambient Lighting FX (Fixed) */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[radial-gradient(circle_at_50%_-20%,rgba(59,130,246,0.1),transparent_60%)]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-[#080808]" />
          <div className="absolute -top-1/4 -left-1/4 w-3/4 h-3/4 bg-primary/5 rounded-full blur-[160px] opacity-40 animate-pulse" />
          <div className="absolute -bottom-1/4 -right-1/4 w-3/4 h-3/4 bg-blue-500/5 rounded-full blur-[160px] opacity-40" />
        </div>
      </main>

      {/* Floating Action Links */}
      <footer className="p-6 bg-black/40 backdrop-blur-2xl border-t border-white/5">
        <div className="max-w-sm mx-auto space-y-4">
          <div className="grid grid-cols-3 gap-3">
             {shop.instagram && (
               <a 
                 href={`https://instagram.com/${shop.instagram.replace('@', '')}`}
                 target="_blank"
                 rel="noopener noreferrer"
                 className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
               >
                 <Instagram className="w-5 h-5 text-pink-500" />
                 <span className="text-[8px] font-bold uppercase tracking-widest text-white/60">Follow</span>
               </a>
             )}
             <a 
               href={`https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, '')}`}
               target="_blank"
               rel="noopener noreferrer"
               className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
             >
               <Phone className="w-5 h-5 text-green-500" />
               <span className="text-[8px] font-bold uppercase tracking-widest text-white/60">Order</span>
             </a>
             {shop.website && (
               <a 
                 href={shop.website}
                 target="_blank"
                 rel="noopener noreferrer"
                 className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
               >
                 <Globe className="w-5 h-5 text-blue-400" />
                 <span className="text-[8px] font-bold uppercase tracking-widest text-white/60">Site</span>
               </a>
             )}
          </div>
          
          <Button 
            className="w-full h-14 rounded-2xl bg-primary text-white font-heading font-black italic tracking-wide group"
            onClick={() => window.open(`https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, '')}?text=Hi, I'm interested in products from your catalog!`, '_blank')}
          >
            ORDER VIA WHATSAPP
            <ExternalLink className="w-4 h-4 ml-2 opacity-40 group-hover:opacity-100 transition-opacity" />
          </Button>

          <p className="text-center text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] pt-2">
            POWERED BY BRANDIN AI
          </p>
        </div>
      </footer>
    </div>
  );
}
