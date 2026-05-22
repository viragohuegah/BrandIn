import { useMemo } from 'react';
import { Catalog, Product, DesignStyle, Shop } from '@/types';
import { motion } from 'framer-motion';
import { Sparkles, Utensils, Award, BookOpen, Camera, Coffee, Store } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getCountryConfig } from '@/config/countries';
import { calculateCatalogPages } from '@/lib/catalogUtils';

import { MapPreview } from './MapPreview';

interface BookletRendererProps {
  catalog: Catalog;
  products: Product[];
  pageIndex: number;
  style: DesignStyle;
  shop?: Shop;
  onPageCount?: (count: number) => void;
  isExporting?: boolean;
  themeMode?: 'light' | 'dark';
}

const getFormattedPrice = (price: number, countryConfig: any) => {
  if (countryConfig.currency === 'IDR' && price >= 1000) {
    return `${Math.floor(price / 1000)}k`;
  }
  return new Intl.NumberFormat(countryConfig.locale, { 
    style: 'currency', 
    currency: countryConfig.currency, 
    maximumFractionDigits: 0 
  }).format(price);
};

const ProductVariants = ({ variants, accentClass, isDark, country }: { variants?: any[], accentClass?: string, isDark?: boolean, country?: string }) => {
  if (!variants || variants.length === 0) return null;
  
  const config = getCountryConfig(country);
  
  return (
    <div className={`mt-4 space-y-1 ${isDark ? 'opacity-80' : 'opacity-90'}`}>
      {variants.map((v) => (
        <div key={v.id} className="flex justify-between items-center gap-4 py-1 border-t border-current/10">
          <span className="text-[10px] sm:text-xs uppercase tracking-wider font-medium">{v.name}</span>
          <span className={`text-[10px] sm:text-xs font-bold ${accentClass}`}>
            {getFormattedPrice(v.price, config)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function BookletRenderer({ catalog, products, pageIndex, style, shop: propShop, onPageCount, isExporting, themeMode: propThemeMode }: BookletRendererProps) {
  const storeShop = useStore(state => state.shop);
  const shop = propShop || storeShop;
  const countryConfig = getCountryConfig(shop?.country);
  const themeMode = propThemeMode || catalog.themeMode || 'light';
  
  const formatPrice = (price: number) => {
    if (style === 'Minimalist Light Dining' && shop?.country === 'Indonesia' && price >= 1000) {
      if (price % 1000 === 0) return `${Math.floor(price / 1000)}K`;
      return `${(price / 1000).toFixed(1)}K`;
    }
    return getFormattedPrice(price, countryConfig);
  };

  const getStyleProps = () => {
    switch (style) {
      case 'Minimal Text Menu':
        return themeMode === 'dark' ? {
          bg: 'bg-[#121212]',
          text: 'text-stone-100',
          accent: 'text-stone-400',
          font: 'font-sans',
          card: 'border-b border-stone-800 py-4 flex justify-between items-center',
          heading: 'text-4xl font-light tracking-widest uppercase mb-12 border-b-2 border-stone-100 pb-2'
        } : {
          bg: 'bg-[#F9F9F9]',
          text: 'text-stone-900',
          accent: 'text-stone-500',
          font: 'font-sans',
          card: 'border-b border-stone-200 py-4 flex justify-between items-center',
          heading: 'text-4xl font-light tracking-widest uppercase mb-12 border-b-2 border-stone-900 pb-2'
        };
      case 'Editorial Magazine':
        return themeMode === 'dark' ? {
          bg: 'bg-[#09090B]',
          text: 'text-zinc-50',
          accent: 'text-orange-500',
          font: 'font-serif',
          card: 'relative group overflow-hidden rounded-lg',
          heading: 'text-8xl font-black tracking-tighter leading-none mb-16 italic'
        } : {
          bg: 'bg-white',
          text: 'text-zinc-900',
          accent: 'text-orange-600',
          font: 'font-serif',
          card: 'relative group overflow-hidden rounded-lg',
          heading: 'text-8xl font-black tracking-tighter leading-none mb-16 italic'
        };
      case 'Street Food Poster':
        return themeMode === 'dark' ? {
          bg: 'bg-[#1E0B2E]',
          text: 'text-yellow-300',
          accent: 'text-pink-500',
          font: 'font-sans',
          card: 'bg-white/5 backdrop-blur-md p-4 rounded-3xl border-4 border-yellow-300 mb-6',
          heading: 'text-7xl font-black uppercase skew-x-[-12deg] tracking-tighter mb-12 bg-yellow-300 text-black p-4 inline-block'
        } : {
          bg: 'bg-yellow-400',
          text: 'text-black',
          accent: 'text-red-600',
          font: 'font-sans',
          card: 'bg-white p-4 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-4 border-black mb-6',
          heading: 'text-7xl font-black uppercase skew-x-[-12deg] tracking-tighter mb-12 bg-black text-white p-4 inline-block'
        };
      case 'Luxury Fine Dining':
        return themeMode === 'light' ? {
          bg: 'bg-[#16120D]',
          text: 'text-stone-200',
          accent: 'text-amber-600',
          font: 'font-serif',
          card: 'mb-12 text-center border-none',
          heading: 'text-5xl font-serif font-light italic tracking-widest mb-24 opacity-80'
        } : {
          bg: 'bg-[#090909]',
          text: 'text-stone-100',
          accent: 'text-amber-500',
          font: 'font-serif',
          card: 'mb-12 text-center border-none',
          heading: 'text-5xl font-serif font-light italic tracking-widest mb-24 opacity-80'
        };
      case 'Minimalist Light Dining':
        return themeMode === 'dark' ? {
          bg: 'bg-[#0B0B0C]',
          text: 'text-stone-200',
          accent: 'text-[#C5A059]',
          font: 'font-serif',
          card: 'mb-8 text-center relative py-8 px-6',
          heading: 'text-3xl font-serif font-medium tracking-[0.2em] uppercase mb-12 text-center opacity-80'
        } : {
          bg: 'bg-[#1A1A1E]',
          text: 'text-stone-200',
          accent: 'text-[#C5A059]',
          font: 'font-serif',
          card: 'mb-8 text-center relative py-8 px-6',
          heading: 'text-3xl font-serif font-medium tracking-[0.2em] uppercase mb-12 text-center opacity-80'
        };
      case 'Japanese Izakaya':
        return themeMode === 'dark' ? {
          bg: 'bg-[#18140F]',
          text: 'text-[#FAF3E0]',
          accent: 'text-[#FF4A4A]',
          font: 'font-serif',
          card: 'border-2 border-[#FAF3E0] p-6 bg-white/5 relative overflow-hidden',
          heading: 'text-6xl font-serif font-bold mb-16 relative after:absolute after:bottom-0 after:left-0 after:w-20 after:h-2 after:bg-[#FF4A4A]'
        } : {
          bg: 'bg-[#FAF3E0]',
          text: 'text-[#2D2D2D]',
          accent: 'text-[#D72323]',
          font: 'font-serif',
          card: 'border-2 border-[#2D2D2D] p-6 bg-white/50 relative overflow-hidden',
          heading: 'text-6xl font-serif font-bold mb-16 relative after:absolute after:bottom-0 after:left-0 after:w-20 after:h-2 after:bg-[#D72323]'
        };
      case 'Modern Catalog':
        return themeMode === 'dark' ? {
          bg: 'bg-[#1C1C1E]',
          text: 'text-[#F5F5F7]',
          accent: 'text-blue-400',
          font: 'font-sans',
          card: 'bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-sm',
          heading: 'text-5xl font-bold tracking-tight mb-16'
        } : {
          bg: 'bg-[#F5F5F7]',
          text: 'text-black',
          accent: 'text-blue-600',
          font: 'font-sans',
          card: 'bg-white p-6 rounded-2xl shadow-sm',
          heading: 'text-5xl font-bold tracking-tight mb-16'
        };
      case 'Retro Warung':
        return themeMode === 'dark' ? {
          bg: 'bg-[#21150D]',
          text: 'text-[#FAF0DD]',
          accent: 'text-[#E05252]',
          font: 'font-serif',
          card: 'bg-[#2E190E] border border-[#FAF0DD]/20 p-6 rounded-none shadow-inner',
          heading: 'text-5xl font-serif font-black underline decoration-double decoration-[#E05252] mb-12'
        } : {
          bg: 'bg-[#EBD9B4]',
          text: 'text-[#461B1B]',
          accent: 'text-[#8B2222]',
          font: 'font-serif',
          card: 'bg-[#F9EFDB] border border-[#461B1B]/20 p-6 rounded-none shadow-inner',
          heading: 'text-5xl font-serif font-black underline decoration-double decoration-[#8B2222] mb-12'
        };
      case 'Classic Bistro':
        return themeMode === 'dark' ? {
          bg: 'bg-[#140E06]',
          text: 'text-[#FAF6F0]',
          accent: 'text-[#E53B3B]',
          font: 'font-serif',
          card: 'border-b border-[#FAF6F0]/20 pb-4 mb-4 flex justify-between items-end',
          heading: 'text-5xl font-serif font-black text-center mb-16 border-double border-b-4 border-[#FAF6F0] pb-4'
        } : {
          bg: 'bg-[#FCF5E5]',
          text: 'text-[#1A2F23]',
          accent: 'text-[#8B0000]',
          font: 'font-serif',
          card: 'border-b border-[#1A2F23]/10 pb-4 mb-4 flex justify-between items-end',
          heading: 'text-5xl font-serif font-black text-center mb-16 border-double border-b-4 border-[#1A2F23] pb-4'
        };
      case 'Minimalist Nordic':
        return themeMode === 'dark' ? {
          bg: 'bg-[#0F172A]',
          text: 'text-slate-100',
          accent: 'text-slate-400',
          font: 'font-sans',
          card: 'mb-12 group',
          heading: 'text-3xl font-sans font-light tracking-[0.3em] uppercase text-center mb-24'
        } : {
          bg: 'bg-white',
          text: 'text-[#333333]',
          accent: 'text-[#5C7285]',
          font: 'font-sans',
          card: 'mb-12 group',
          heading: 'text-3xl font-sans font-light tracking-[0.3em] uppercase text-center mb-24'
        };
      case 'Rustic Farmhouse':
        return themeMode === 'dark' ? {
          bg: 'bg-[#1C1712]',
          text: 'text-[#EDE8E4]',
          accent: 'text-[#97BD55]',
          font: 'font-serif',
          card: 'bg-[#29221C] p-6 rounded-lg border border-[#EDE8E4]/10 mb-6',
          heading: 'text-5xl font-serif italic font-bold text-[#EDE8E4] mb-12 text-center'
        } : {
          bg: 'bg-[#FDFBF7]',
          text: 'text-[#4A3728]',
          accent: 'text-[#6B8E23]',
          font: 'font-serif',
          card: 'bg-[#F2EDE4]/50 p-6 rounded-lg border border-[#4A3728]/10 mb-6',
          heading: 'text-5xl font-serif italic font-bold text-[#4A3728] mb-12 text-center'
        };
      case 'Futuristic Cyberpunk':
        return themeMode === 'light' ? {
          bg: 'bg-[#1B0324]',
          text: 'text-[#FF00FF]',
          accent: 'text-[#00FF41]',
          font: 'font-mono',
          card: 'border border-[#FF00FF] p-4 bg-[#0F0114] relative overflow-hidden shadow-[0_0_15px_rgba(255,0,255,0.2)]',
          heading: 'text-5xl font-mono font-black uppercase tracking-tighter mb-12 bg-[#FF00FF] text-white px-6 py-3 inline-block shadow-[8px_8px_0px_#00FF41]'
        } : {
          bg: 'bg-[#050505]',
          text: 'text-[#00FF41]',
          accent: 'text-[#FF00FF]',
          font: 'font-mono',
          card: 'border border-[#00FF41]/30 p-4 bg-[#0A0A0A] relative overflow-hidden shadow-[0_0_15px_rgba(0,255,65,0.1)]',
          heading: 'text-5xl font-mono font-black uppercase tracking-tighter mb-12 bg-[#00FF41] text-black px-6 py-3 inline-block shadow-[8px_8px_0px_#FF00FF]'
        };
      case 'Swiss Bauhaus':
        return themeMode === 'dark' ? {
          bg: 'bg-[#181818]',
          text: 'text-[#EDEDED]',
          accent: 'text-[#FF4D5B]',
          font: 'font-sans',
          card: 'relative border-t-[12px] border-[#EDEDED] pt-6 mb-12',
          heading: 'text-[120px] font-sans font-black leading-[0.75] tracking-tighter mb-24'
        } : {
          bg: 'bg-[#EDEDED]',
          text: 'text-black',
          accent: 'text-[#E63946]',
          font: 'font-sans',
          card: 'relative border-t-[12px] border-black pt-6 mb-12',
          heading: 'text-[120px] font-sans font-black leading-[0.75] tracking-tighter mb-24'
        };
      case 'Tropical Botanical':
        return themeMode === 'dark' ? {
          bg: 'bg-[#0E1613]',
          text: 'text-[#EAF3EE]',
          accent: 'text-[#E0BA9B]',
          font: 'font-serif',
          card: 'border-none p-0 mb-10',
          heading: 'text-6xl font-serif italic text-center mb-16 text-[#EAF3EE]'
        } : {
          bg: 'bg-[#F0F4F1]',
          text: 'text-[#1E3F31]',
          accent: 'text-[#D4A373]',
          font: 'font-serif',
          card: 'border-none p-0 mb-10',
          heading: 'text-6xl font-serif italic text-center mb-16 text-[#1E3F31]'
        };
      case 'Pop Art Bold':
        return themeMode === 'dark' ? {
          bg: 'bg-[#310A47]',
          text: 'text-[#FFE200]',
          accent: 'text-pink-400',
          font: 'font-sans',
          card: 'bg-zinc-950 border-[8px] border-[#FFE200] p-6 -rotate-2 shadow-[15px_15px_0px_0px_rgba(255,226,0,0.3)] mb-12',
          heading: 'text-9xl font-sans font-black uppercase tracking-tighter mb-20 drop-shadow-[6px_6px_0px_#FF00FF] -skew-x-12'
        } : {
          bg: 'bg-[#FFE200]',
          text: 'text-black',
          accent: 'text-[#FF00FF]',
          font: 'font-sans',
          card: 'bg-white border-[8px] border-black p-6 -rotate-2 shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] mb-12',
          heading: 'text-9xl font-sans font-black uppercase tracking-tighter mb-20 drop-shadow-[6px_6px_0px_#FF00FF] -skew-x-12'
        };
      case 'Tomoro Modern':
        return themeMode === 'dark' ? {
          bg: 'bg-[#121212]',
          text: 'text-zinc-100',
          accent: 'text-[#F27D26]',
          font: 'font-sans',
          card: 'border-b border-zinc-900 py-6 mb-2',
          heading: 'text-5xl font-black uppercase tracking-tight mb-16 text-zinc-100 border-l-[12px] border-[#F27D26] pl-8'
        } : {
          bg: 'bg-white',
          text: 'text-[#1A1A1A]',
          accent: 'text-[#F27D26]',
          font: 'font-sans',
          card: 'border-b border-zinc-100 py-6 mb-2',
          heading: 'text-5xl font-black uppercase tracking-tight mb-16 text-[#1A1A1A] border-l-[12px] border-[#F27D26] pl-8'
        };
      default:
        return {
          bg: 'bg-white',
          text: 'text-zinc-900',
          accent: 'text-primary',
          font: 'font-sans',
          card: 'p-4 bg-zinc-50 rounded-xl',
          heading: 'text-4xl font-bold'
        };
    }
  };

  const s = getStyleProps();

  const PAGE_BASE_CLASS = `w-full aspect-[1/1.414] relative overflow-hidden flex flex-col shadow-2xl mx-auto rounded-none transition-all duration-300 ${s.bg || 'bg-white'}`;

  const pages = useMemo(() => {
    const list = calculateCatalogPages(catalog, products, style);
    onPageCount?.(list.length);
    return list;
  }, [catalog, products, style, onPageCount]);

  const currentPage = pages[pageIndex % pages.length];

  const Overlay = () => {
    if (style === 'Retro Warung') return (
      <div className="absolute inset-0 pointer-events-none z-50 opacity-10 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/handmade-paper.png')]" />
    );
    if (style === 'Japanese Izakaya') return (
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/rice-paper.png')]" />
    );
    if (style === 'Rustic Farmhouse') return (
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.08] mix-blend-color-burn bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />
    );
    if (style === 'Tropical Botanical') return (
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.05] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/leaf.png')]" />
    );
    if (style === 'Futuristic Cyberpunk') return (
      <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(0,255,65,0.08)_1.5px,transparent_1.5px)] [background-size:30px_30px]" />
        <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-[#00FF41]/10 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-[#FF00FF]/5 to-transparent" />
      </div>
    );
    if (style === 'Pop Art Bold') return (
        <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.15] mix-blend-overlay bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:6px_6px]" />
    );
    if (style === 'Tomoro Modern') return (
        <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden opacity-[0.03]">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(242,125,38,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(242,125,38,0.1)_1px,transparent_1px)] [background-size:40px_40px]" />
        </div>
    );
    if (style === 'Swiss Bauhaus') return (
        <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/concrete-wall.png')]" />
    );
    return (
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.05] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]" />
    );
  };

  if (currentPage.type === 'cover') {
    const hasCoverImage = !!catalog.coverImageUrl;
    
    if (style === 'Editorial Magazine') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text}`}>
                <Overlay />
                <div className="absolute inset-0 z-0">
                    <img src={catalog.coverImageUrl || `https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=2070`} className="w-full h-full object-cover" alt="Cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                </div>
                <div className="relative z-10 flex-1 flex flex-col justify-end p-8 sm:p-20 space-y-4">
                    <motion.div 
                        initial={isExporting ? { x: 0 } : { x: -100 }} 
                        animate={{ x: 0 }} 
                        transition={{ duration: isExporting ? 0 : 0.6 }}
                        className="text-5xl sm:text-[100px] lg:text-[120px] leading-none font-black italic text-white tracking-tighter mix-blend-difference break-words max-w-full"
                    >
                        {catalog.coverTitle || shop?.name}
                    </motion.div>
                    <p className="text-white text-lg sm:text-2xl font-serif italic max-w-xl opacity-90 leading-snug">{catalog.coverSubtitle || shop?.description}</p>
                </div>
                <div className="absolute top-8 right-8 sm:top-16 sm:right-16 z-10 text-right text-white vertical-text tracking-[0.5em] font-black opacity-60 uppercase text-[10px] sm:text-xs">
                    Volume • No. 01 • 2026
                </div>
            </div>
        );
    }

    if (style === 'Luxury Fine Dining') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} items-center justify-center p-8 sm:p-24 text-center`}>
                <Overlay />
                <div className="w-full h-full border border-amber-500/20 absolute inset-4 sm:inset-12 pointer-events-none" />
                <div className="space-y-6 sm:space-y-12 relative z-10 max-w-2xl px-4">
                    <motion.div 
                        initial={isExporting ? { opacity: 1 } : { opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        transition={{ duration: isExporting ? 0 : 0.6 }}
                        className="flex flex-col items-center gap-2 sm:gap-4"
                    >
                        <Utensils className="w-6 h-6 sm:w-12 sm:h-12 text-amber-500 opacity-40" />
                        <span className="text-[8px] sm:text-xs tracking-[0.6em] sm:tracking-[0.8em] font-bold uppercase opacity-30">The Culinary Archive</span>
                    </motion.div>
                    <h1 className="text-4xl sm:text-8xl font-serif italic tracking-tighter text-amber-500/80 leading-tight">{catalog.coverTitle || shop?.name}</h1>
                    <p className="text-xs sm:text-lg font-serif italic opacity-40 max-w-xs sm:max-w-md mx-auto leading-snug">{catalog.coverSubtitle || shop?.description}</p>
                    <div className="pt-4 sm:pt-12 text-[7px] sm:text-[10px] tracking-[0.3em] sm:tracking-[0.5em] font-bold uppercase opacity-20">
                        {shop?.instagram} • {shop?.whatsapp}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Minimalist Light Dining') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} items-center justify-center p-8 sm:p-20 text-center`}>
                <Overlay />
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                    <div className="w-full h-full border-[100px] border-[#C5A059] rounded-full scale-150 blur-3xl" />
                </div>
                <div className="space-y-6 sm:space-y-12 relative z-10 max-w-3xl">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-2"
                    >
                        <div className="w-12 h-[1px] bg-[#C5A059] mx-auto" />
                        <p className="text-[10px] sm:text-xs tracking-[0.6em] font-medium uppercase opacity-40">Presentation of Taste</p>
                    </motion.div>
                    
                    <div className="space-y-4 sm:space-y-6">
                        <h1 className="text-4xl sm:text-8xl font-serif font-light tracking-tight text-current leading-[0.9]">{catalog.coverTitle || shop?.name}</h1>
                        <div className="flex items-center justify-center gap-6">
                            <div className="h-[1px] flex-1 bg-current opacity-10" />
                            <Sparkles className="w-4 h-4 text-[#C5A059] opacity-40" />
                            <div className="h-[1px] flex-1 bg-current opacity-10" />
                        </div>
                        <p className="text-xs sm:text-xl font-serif italic opacity-50 px-8 leading-snug font-light">{catalog.coverSubtitle || shop?.description}</p>
                    </div>

                    <div className="pt-8 sm:pt-16 flex flex-col items-center gap-4">
                        <div className="w-1 h-12 bg-gradient-to-b from-[#C5A059]/40 to-transparent" />
                        <span className="text-[8px] sm:text-[10px] tracking-[0.4em] font-bold uppercase opacity-20 italic">Curated Experience // {new Date().getFullYear()}</span>
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Swiss Bauhaus') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12`}>
                <Overlay />
                <div className="absolute top-0 right-0 w-1/3 sm:w-1/2 h-full bg-[#DB3E3E] z-0" />
                <div className="relative z-10 h-full flex flex-col">
                    <div className="bg-black text-white p-4 sm:p-8 inline-block self-start mb-auto">
                        <h1 className="text-5xl sm:text-[100px] font-black leading-none tracking-tighter uppercase line-clamp-2">
                            {catalog.coverTitle || shop?.name}
                        </h1>
                    </div>
                    <div className="mt-auto bg-white p-6 sm:p-12 border-t-[10px] sm:border-t-[20px] border-black">
                        <p className="text-xl sm:text-2xl font-bold uppercase tracking-widest line-clamp-2 leading-snug">{catalog.coverSubtitle || shop?.description}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Futuristic Cyberpunk') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} items-center justify-center p-10 sm:p-20`}>
                <Overlay />
                <div className="absolute w-full h-[1px] bg-[#00FF41]/20 top-1/4" />
                <div className="absolute w-full h-[1px] bg-[#00FF41]/20 top-3/4" />
                <div className="relative z-10 border-2 sm:border-4 border-[#00FF41] p-8 sm:p-16 bg-black/40 backdrop-blur-sm">
                    <div className="text-[8px] sm:text-[10px] mb-2 sm:mb-4 opacity-50 tracking-[0.3em] sm:tracking-[0.5em] uppercase font-mono">System.Boot // {shop?.name?.replace(/\s/g, '_').toUpperCase()}</div>
                    <h1 className="text-4xl sm:text-7xl font-mono font-black uppercase text-[#00FF41] mb-6 sm:mb-8 shadow-[0_0_20px_#00FF4133] line-clamp-2">
                        {catalog.coverTitle || shop?.name}
                    </h1>
                    <p className="text-sm sm:text-lg font-mono text-[#FF00FF] opacity-80 uppercase tracking-widest border-l-2 sm:border-l-4 border-[#FF00FF] pl-4">
                        {catalog.coverSubtitle || shop?.description}
                    </p>
                </div>
                <div className="absolute bottom-6 sm:bottom-12 right-6 sm:right-12 font-mono text-[6px] sm:text-[8px] opacity-30 text-right uppercase">
                    Protocol: CATALOG_V4<br/>Encryption: ACTIVE
                </div>
            </div>
        );
    }

    return (
      <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} items-center justify-center text-center p-12 overflow-hidden`}>
         <Overlay />
         {catalog.coverImageUrl && (
            <div className="absolute inset-0 z-0">
               <img 
                  src={catalog.coverImageUrl} 
                  className="w-full h-full object-cover animate-fade-in" 
                  alt="Cover Background" 
                  referrerPolicy="no-referrer" 
               />
               <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
            </div>
         )}
         <div className={`relative z-10 space-y-8 w-full max-w-2xl ${catalog.coverImageUrl ? 'text-white' : ''}`}>
            {shop?.logoUrl && (
                <div className="w-24 h-24 mx-auto mb-8 relative">
                     <img src={shop.logoUrl} className="w-full h-full object-cover rounded-full shadow-lg border-2 border-white/20" alt="Logo" referrerPolicy="no-referrer" />
                </div>
            )}
            <h1 className={`${s.heading} !border-none !mb-0 text-5xl sm:text-7xl font-extrabold tracking-tight ${catalog.coverImageUrl ? 'text-white drop-shadow-md' : ''}`}>{catalog.coverTitle || shop?.name}</h1>
            <div className="w-20 h-1 bg-current mx-auto opacity-40" />
            <p className="text-sm sm:text-xl italic opacity-90 max-w-lg mx-auto leading-relaxed">{catalog.coverSubtitle || shop?.description}</p>
         </div>
      </div>
    );
  }

  if (currentPage.type === 'content') {
    if (style === 'Luxury Fine Dining') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-10 sm:p-24 items-center font-serif`}>
                <Overlay />
                <div className="absolute inset-4 sm:inset-12 border border-amber-500/10 pointer-events-none" />
                
                <div className="flex-1 flex flex-col justify-center w-full">
                    <div className="mb-12 sm:mb-20 text-center flex-shrink-0 relative z-10 w-full px-4">
                        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.8em] text-amber-500/60 mb-2 sm:mb-4">La Carte Du Jour</p>
                        <h2 className="text-2xl sm:text-6xl font-serif italic tracking-[0.1em] sm:tracking-widest text-amber-500/80 break-words max-w-2xl mx-auto leading-tight">{currentPage.sectionTitle}</h2>
                        <div className="w-10 sm:w-12 h-[1px] bg-amber-500/40 mx-auto mt-6 sm:mt-8" />
                    </div>

                    <div className="w-full max-w-2xl mx-auto space-y-10 sm:space-y-16 pb-12">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className="group text-center">
                                <div className="space-y-3 sm:space-y-4">
                                    <h3 className="text-xl sm:text-3xl font-serif tracking-widest uppercase mb-1 sm:mb-2 group-hover:text-amber-500 transition-colors leading-tight">{p.name}</h3>
                                    <p className="text-xs sm:text-base font-serif italic opacity-40 leading-snug max-w-md mx-auto">{p.description}</p>
                                    <div className="pt-1">
                                        <ProductVariants variants={p.variants} accentClass="text-amber-500 font-light" country={shop?.country} />
                                    </div>
                                    <div className="text-lg sm:text-xl font-serif italic text-amber-500/90 pt-2">
                                        {formatPrice(p.price)}
                                    </div>
                                </div>
                                <div className="w-8 h-[1px] bg-amber-500/10 mx-auto mt-8 sm:mt-12 group-last:hidden" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-auto pt-8 sm:pt-16 border-t border-amber-500/10 w-full text-center">
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.3em] sm:tracking-[0.5em] opacity-30 italic">{shop?.name} • Excellence in Gastronomy</span>
                </div>
            </div>
        );
    }

    if (style === 'Minimalist Light Dining') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-16 items-center font-serif`}>
                <Overlay />
                <div className="flex-1 flex flex-col justify-center w-full">
                    <div className="mb-8 sm:mb-16 text-center flex-shrink-0 relative z-10 w-full px-4">
                        <div className="inline-block px-8 py-4 border border-current/10 space-y-2">
                            <p className="text-[8px] sm:text-[10px] uppercase tracking-[0.4em] font-medium opacity-30">Menu Distinction</p>
                            <h2 className="text-xl sm:text-4xl font-serif font-light tracking-tight text-current italic break-words max-w-2xl mx-auto leading-tight">{currentPage.sectionTitle}</h2>
                        </div>
                    </div>

                    <div className="w-full max-w-5xl mx-auto pb-12">
                        <div className="flex flex-wrap justify-center gap-x-8 gap-y-10 sm:gap-y-16">
                            {currentPage.products.map((p: Product) => (
                                <div key={p.id} className="group flex flex-col items-center text-center w-full md:w-[calc(50%-2rem)] max-w-md">
                                    <div className="space-y-3 sm:space-y-4 w-full">
                                        <h3 className="text-lg sm:text-2xl font-serif font-light tracking-widest uppercase mb-1 group-hover:text-[#C5A059] transition-all duration-700 leading-tight">{p.name}</h3>
                                        <div className="w-6 h-[1px] bg-[#C5A059]/30 mx-auto" />
                                        <p className="text-[10px] sm:text-sm font-serif italic opacity-40 leading-snug max-w-[240px] mx-auto font-light">{p.description}</p>
                                        <div className="pt-1 max-w-[240px] mx-auto w-full">
                                            <ProductVariants variants={p.variants} accentClass="text-[#C5A059] font-medium" country={shop?.country} />
                                        </div>
                                        <div className="text-base sm:text-xl font-serif font-light tracking-[0.2em] text-[#C5A059] pt-2">
                                            {formatPrice(p.price)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-auto pt-8 border-t border-current/10 w-full flex justify-between items-center px-10 text-[6px] sm:text-[8px] uppercase tracking-[0.5em] font-medium opacity-20 italic">
                    <span>{shop?.name}</span>
                    <span>Selective Pure Menu</span>
                </div>
            </div>
        );
    }

    if (style === 'Japanese Izakaya') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 lg:p-16 font-serif`}>
                <Overlay />
                <div className="mb-8 border-b-4 border-[#D72323] pb-4 flex-shrink-0 text-left">
                    <h2 className={s.heading + " !text-3xl sm:!text-6xl !mb-0 after:hidden tracking-tighter italic break-words"}>{currentPage.sectionTitle}</h2>
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.4em] opacity-40 mt-1">Recommended Selection</p>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                    <div className="grid grid-cols-1 gap-6 sm:gap-10 pb-12">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex flex-row gap-4 sm:gap-6 p-4 sm:p-6 relative border-black/10 group h-fit items-center"}>
                                {p.imageUrl && (
                                    <div className="w-24 sm:w-48 aspect-square overflow-hidden border-2 border-black/10 flex-shrink-0">
                                        <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start gap-4 mb-2 relative z-10">
                                        <h3 className="text-xl sm:text-4xl font-serif font-black leading-tight min-w-0 break-words text-left">{p.name}</h3>
                                        <div className="bg-[#D72323] text-white px-3 py-1 sm:px-4 sm:py-2 font-black whitespace-nowrap text-base sm:text-xl shadow-[4px_4px_0px_rgba(0,0,0,0.1)]">
                                            {formatPrice(p.price)}
                                        </div>
                                    </div>
                                    <p className="text-xs sm:text-base opacity-70 italic mb-3 text-left leading-snug">{p.description}</p>
                                    <ProductVariants variants={p.variants} accentClass="text-[#D72323]" country={shop?.country} />
                                </div>
                                <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity hidden sm:block">
                                    <Utensils className="w-16 h-16" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="mt-auto flex justify-between items-center text-[7px] sm:text-[10px] opacity-40 uppercase tracking-[0.5em] flex-shrink-0 pt-4 border-t border-black/10">
                    <span className="font-bold">Authentic Culinary Heritage</span>
                    <span className="font-black">{shop?.name} • TOKYO ORIGIN</span>
                </div>
            </div>
        );
    }

    if (style === 'Modern Catalog') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-10 lg:p-16 font-sans`}>
                <Overlay />
                <div className="mb-8 flex-shrink-0">
                    <h2 className={s.heading + " !text-2xl sm:!text-5xl lg:!text-6xl !mb-2 text-left break-words"}>{currentPage.sectionTitle}</h2>
                    <div className="h-1.5 w-20 bg-blue-600 rounded-full" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pb-12 w-full max-w-6xl mx-auto">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex flex-col gap-4 sm:gap-6 p-4 sm:p-6 hover:shadow-2xl transition-all duration-300 group h-full"}>
                                {p.imageUrl && (
                                    <div className="w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden flex-shrink-0 border border-zinc-100/50 shadow-sm">
                                        <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={p.name} />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0 flex flex-col">
                                    <div className="flex justify-between items-start gap-4 mb-2 sm:mb-4">
                                        <div className="flex-1">
                                            <h3 className="text-lg sm:text-2xl font-black tracking-tight text-left leading-tight group-hover:text-blue-600 transition-colors uppercase break-words">{p.name}</h3>
                                            <div className="h-1 w-10 bg-blue-600 rounded-full mt-2" />
                                        </div>
                                        <span className="text-blue-600 font-black whitespace-nowrap text-base sm:text-2xl">{formatPrice(p.price)}</span>
                                    </div>
                                    <p className="text-xs sm:text-sm leading-snug opacity-60 text-left mb-4 sm:mb-6 break-words whitespace-normal">{p.description}</p>
                                    <div className="mt-auto">
                                        <ProductVariants variants={p.variants} accentClass="text-blue-600" country={shop?.country} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Retro Warung') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 font-serif`}>
                <Overlay />
                <div className="mb-10 text-center flex-shrink-0">
                    <h2 className={s.heading + " !text-2xl sm:!text-4xl !mb-0 break-words"}>{currentPage.sectionTitle}</h2>
                    <div className="w-20 h-px bg-[#461B1B]/20 mx-auto mt-4" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                    <div className="space-y-4 pb-12 w-full max-w-3xl mx-auto">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex gap-4 items-center min-h-[80px] p-4"}>
                                {p.imageUrl && (
                                    <div className="w-20 h-20 flex-shrink-0 border-2 border-[#461B1B]/10 p-1 bg-white shadow-sm">
                                        <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-end gap-2 border-b-2 border-dotted border-[#461B1B]/20 pb-0.5 mb-1">
                                        <h3 className="text-sm font-black uppercase text-left break-words whitespace-normal">{p.name}</h3>
                                        <span className="font-bold text-[#8B2222] whitespace-nowrap text-xs">{formatPrice(p.price)}</span>
                                    </div>
                                    <p className="text-[9px] opacity-70 text-left break-words whitespace-normal">{p.description}</p>
                                    <ProductVariants variants={p.variants} accentClass="text-[#8B2222]" country={shop?.country} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Minimal Text Menu') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-24 items-center font-sans`}>
                <Overlay />
                <div className="flex-1 flex flex-col justify-center w-full">
                    <div className="mb-12 sm:mb-24 text-center flex-shrink-0 w-full px-4">
                        <h2 className="text-xl sm:text-5xl font-light tracking-[0.2em] sm:tracking-[0.5em] uppercase border-b border-stone-200 pb-4 sm:pb-8 inline-block max-w-full break-words">{currentPage.sectionTitle}</h2>
                    </div>
                    <div className="w-full max-w-2xl mx-auto space-y-12 sm:space-y-20 pb-12 sm:pb-32">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className="text-center group">
                                <div className="space-y-3 sm:space-y-4">
                                    <h3 className="text-xl sm:text-4xl font-medium tracking-tight group-hover:text-stone-500 transition-colors uppercase break-words leading-tight">{p.name}</h3>
                                    <p className="text-sm sm:text-base opacity-40 font-light leading-snug max-w-lg mx-auto">{p.description}</p>
                                    <div className="w-full max-w-xs mx-auto">
                                        <ProductVariants variants={p.variants} accentClass="text-stone-900 font-bold" country={shop?.country} />
                                    </div>
                                    <div className="text-xl sm:text-2xl font-black tracking-widest pt-2 sm:pt-4">
                                        {formatPrice(p.price)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Editorial Magazine') {
        const p = currentPage.products[0];
        if (!p) return null;

        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 font-serif`}>
                <Overlay />
                
                {/* Best Seller Stamp */}
                <div className="absolute top-8 right-8 sm:top-20 sm:right-20 z-20 pointer-events-none opacity-80 rotate-12">
                     <div className="border-[2px] sm:border-[3px] border-red-700/60 rounded-full p-1 sm:p-2 flex items-center justify-center relative">
                        <div className="border border-red-700/40 rounded-full w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center flex-col text-red-700 font-black uppercase text-[8px] sm:text-[10px] tracking-tighter leading-none">
                            <span className="mb-px bg-red-700 text-white px-1 sm:px-2 py-0.5 rounded-sm scale-75">SELECTED</span>
                            <span className="text-sm sm:text-xl -mb-1">BEST</span>
                            <span>SELLER</span>
                        </div>
                        {/* Wavy Edge Simulation */}
                        <div className="absolute -inset-1 border-[1.5px] sm:border-[2px] border-dotted border-red-700/20 rounded-full" />
                     </div>
                </div>

                <div className="mb-12 flex flex-col items-center text-center flex-shrink-0">
                    <div className="w-12 h-px bg-zinc-300 mb-6" />
                    <p className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-30 mb-2">Editorial Selection</p>
                    <h2 className={s.heading + " !text-5xl !mb-0 !p-0 after:hidden tracking-tighter"}>{currentPage.sectionTitle}</h2>
                </div>

                <div className="flex-1 flex flex-col md:flex-row gap-12 items-center lg:items-start lg:pt-12">
                    <div className="w-full md:w-1/2 min-h-[40vh] max-h-[60vh]">
                        <img 
                            src={p.imageUrl} 
                            className="w-full h-full object-cover shadow-[40px_40px_0px_rgba(0,0,0,0.03)] border border-zinc-100" 
                            alt={p.name} 
                            referrerPolicy="no-referrer" 
                        />
                    </div>
                    <div className="w-full md:w-1/2 flex flex-col justify-center text-left">
                        <div className="mb-8">
                            <h3 className="text-5xl font-black italic tracking-tighter uppercase mb-4 leading-none">
                                {p.name}
                            </h3>
                            <div className="h-1 w-12 bg-zinc-900 mb-6" />
                            <p className="text-sm opacity-60 leading-snug italic mb-8 max-w-sm">
                                {p.description || "A masterfully crafted selection featuring the finest ingredients and authentic preparation methods."}
                            </p>
                            
                            <ProductVariants variants={p.variants} accentClass="text-zinc-900" country={shop?.country} />
                        </div>
                        
                        <div className="mt-auto">
                            <div className="text-[10px] uppercase tracking-widest opacity-40 mb-2">Price for Quality</div>
                            <span className="text-4xl font-black text-zinc-900 italic">
                                {formatPrice(p.price)}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex justify-between items-center text-[8px] uppercase tracking-[0.6em] opacity-40 flex-shrink-0 pt-6 border-t border-zinc-100">
                    <div className="flex gap-4">
                        <span>EST. {new Date().getFullYear()}</span>
                        <span>{shop?.name}</span>
                    </div>
                    <span>VOL. 01 / PAGE {currentPage.sectionTitle.includes('Cont') ? 'II' : 'I'}</span>
                </div>
            </div>
        );
    }

    if (style === 'Street Food Poster') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-4 sm:p-8 font-sans`}>
                <Overlay />
                {/* Background Graphics */}
                <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-yellow-400 rotate-45" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[150px] bg-red-600 -rotate-12" />
                </div>
                
                {/* Street Stamp */}
                <div className="absolute top-4 right-4 z-20 rotate-12">
                     <div className="bg-red-600 text-white border-2 sm:border-4 border-white shadow-lg p-2 rounded-lg -rotate-12 flex flex-col items-center justify-center min-w-[60px] sm:min-w-[70px]">
                        <span className="text-[8px] sm:text-[10px] font-black leading-none italic uppercase">Street</span>
                        <span className="text-lg sm:text-xl font-black leading-none italic uppercase">LEVEL</span>
                     </div>
                </div>

                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-6 flex-shrink-0 relative z-10">
                        <div className="inline-block bg-black text-white px-4 py-1.5 -skew-x-12 mb-1 border-r-4 border-yellow-400">
                            <h2 className="text-xl sm:text-3xl font-black uppercase tracking-tighter italic break-words">
                                {currentPage.sectionTitle}
                            </h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8 sm:gap-12 relative z-10 max-w-4xl mx-auto pb-12">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex flex-col sm:flex-row gap-4 sm:gap-8 bg-white/10 backdrop-blur-sm p-4 sm:p-6 relative group border-2 sm:border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"}>
                                <div className="w-full sm:w-48 lg:w-64 aspect-square bg-zinc-100 overflow-hidden border-2 sm:border-[4px] border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] flex-shrink-0 relative">
                                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} referrerPolicy="no-referrer" />
                                    <div className="absolute top-2 left-2 bg-black text-yellow-400 px-2 py-1 text-[8px] sm:text-xs font-black uppercase italic">
                                        TOP SELLER
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    <div className="flex justify-between items-start gap-4 mb-2 sm:mb-4">
                                         <h3 className="text-2xl sm:text-5xl font-black uppercase mb-1 tracking-tighter text-left leading-none italic break-words">{p.name}</h3>
                                         <div className="bg-yellow-400 text-black px-3 py-1 sm:px-4 sm:py-1.5 font-black text-xl sm:text-4xl italic border-2 sm:border-4 border-black rotate-1 shadow-[4px_4px_0px_rgba(0,0,0,1)] whitespace-nowrap">
                                            {formatPrice(p.price)}
                                        </div>
                                    </div>
                                    <p className="text-xs sm:text-sm lg:text-lg text-left leading-snug mb-4 sm:mb-6 opacity-90 font-bold uppercase italic">{p.description}</p>
                                    <div className="mt-auto">
                                        <ProductVariants variants={p.variants} accentClass="text-red-700 font-black" country={shop?.country} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="mt-auto flex justify-between items-center bg-black text-white px-3 py-1.5 flex-shrink-0 -mx-4 sm:-mx-6 border-t-2 border-yellow-400">
                    <span className="text-[7px] sm:text-[8px] font-black uppercase italic tracking-widest">{shop?.name} • RAW & AUTHENTIC</span>
                    <div className="flex gap-1.5">
                        <div className="w-1.5 h-1.5 bg-yellow-400" />
                        <div className="w-1.5 h-1.5 bg-white" />
                        <div className="w-1.5 h-1.5 bg-red-600" />
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Classic Bistro') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 lg:p-20 border-[4px] sm:border-[24px] border-double border-[#1A2F23]/5`}>
                <Overlay />
                <div className="mb-8 sm:mb-10 flex-shrink-0 text-center">
                    <h2 className={s.heading + " !text-2xl sm:!text-5xl lg:!text-6xl !mb-0 break-words"}>{currentPage.sectionTitle}</h2>
                    <p className="text-[10px] sm:text-xs font-serif italic opacity-40 mt-1 sm:mt-2 uppercase tracking-[0.3em]">Menu du Jour</p>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                    <div className="grid grid-cols-1 gap-6 sm:gap-12 pb-12 sm:pb-20 max-w-5xl mx-auto w-full">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex-row gap-4 sm:gap-12 items-center h-fit p-4 sm:p-6 hover:bg-[#1A2F23]/5 transition-colors duration-200 rounded-xl sm:rounded-2xl border-2 border-[#1A2F23]/10"}>
                                <div className="flex-1 pr-4 sm:pr-6 text-left min-w-0">
                                    <h3 className="text-xl sm:text-5xl font-serif font-black uppercase tracking-tight mb-2 sm:mb-4 leading-tight break-words">{p.name}</h3>
                                    <p className="text-sm sm:text-lg italic opacity-80 leading-snug mb-4 sm:mb-6 break-words whitespace-normal">{p.description}</p>
                                    <ProductVariants variants={p.variants} accentClass="text-[#8B0000] font-black" country={shop?.country} />
                                </div>
                                <div className="text-xl sm:text-4xl font-bold font-serif whitespace-nowrap pb-2 sm:pb-4 border-l sm:border-l-2 border-[#1A2F23]/20 pl-4 sm:pl-12 text-right">
                                    {formatPrice(p.price)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Minimalist Nordic') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-8 sm:p-24 lg:p-20`}>
                <Overlay />
                <div className="mb-10 sm:mb-20 flex-shrink-0 text-center w-full px-4">
                    <h2 className={s.heading + " !text-xl sm:!text-4xl lg:!text-5xl !mb-0 font-light tracking-[0.2em] sm:tracking-[0.4em] break-words"}>{currentPage.sectionTitle}</h2>
                    <div className="w-10 sm:w-12 h-[1px] bg-black/10 mx-auto mt-4 sm:mt-6" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                    <div className="grid grid-cols-1 gap-16 sm:gap-32 pb-20 sm:pb-32 max-w-4xl mx-auto w-full">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " mb-0 group w-full"}>
                                <div className="flex flex-col items-center text-center">
                                    {p.imageUrl && (
                                        <div className="w-full aspect-[21/9] mb-8 sm:mb-12 hover:scale-[1.02] transition-all duration-1000 bg-zinc-50 overflow-hidden rounded-sm">
                                             <img src={p.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt={p.name} />
                                        </div>
                                    )}
                                    <h3 className="text-2xl sm:text-6xl font-bold tracking-[0.2em] mb-4 sm:mb-6 uppercase break-words max-w-full leading-tight">{p.name}</h3>
                                    <p className="text-xs sm:text-sm opacity-40 font-light mb-8 sm:mb-10 leading-snug max-w-2xl">{p.description}</p>
                                    <div className="w-full max-w-md">
                                        <ProductVariants variants={p.variants} accentClass="text-[#5C7285] font-bold" country={shop?.country} />
                                    </div>
                                    <span className="mt-8 sm:mt-12 text-2xl sm:text-3xl font-black tracking-[0.3em] sm:tracking-[0.4em] text-[#5C7285] border-t border-black/5 pt-6 sm:pt-8 w-48 sm:w-64">
                                        {formatPrice(p.price)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (style === 'Swiss Bauhaus') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 lg:p-16`}>
                <Overlay />
                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-8 sm:mb-16 flex items-end gap-3 sm:gap-6 flex-shrink-0 w-full">
                        <h2 className="text-[24px] sm:text-[100px] leading-none font-black tracking-tighter uppercase -mb-1 sm:-mb-2 shrink-0">
                            {currentPage.sectionTitle.slice(0, 3)}
                        </h2>
                        <div className="flex-1 border-b-[4px] sm:border-b-[16px] border-black pb-1 sm:pb-2 min-w-0">
                            <span className="text-xs sm:text-2xl font-black uppercase tracking-widest truncate block">{currentPage.sectionTitle}</span>
                        </div>
                    </div>
                    <div className="max-w-6xl mx-auto w-full">
                        <div className="grid grid-cols-1 gap-px bg-black w-full h-fit pb-12 sm:pb-32 border-2 sm:border-4 border-black shadow-[10px_10px_0px_#00FF41] sm:shadow-[20px_20px_0px_#00FF41]">
                            {currentPage.products.map((p: Product) => (
                                <div key={p.id} className="bg-white p-6 sm:p-12 overflow-hidden relative group">
                                    <div className="flex flex-col md:flex-row gap-8 sm:gap-12 relative z-10 items-center">
                                    {p.imageUrl && (
                                        <div className="w-full md:w-96 aspect-square overflow-hidden border-8 border-black">
                                            <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h3 className="text-5xl sm:text-7xl font-black uppercase leading-[0.8] mb-6 text-left tracking-tighter group-hover:text-[#DB3E3E] transition-colors">{p.name}</h3>
                                        <p className="text-sm font-bold uppercase tracking-tight opacity-50 mb-8 border-l-[12px] border-black pl-6 text-left leading-snug">{p.description}</p>
                                        <ProductVariants variants={p.variants} accentClass="text-black font-black" country={shop?.country} />
                                        <div className="mt-8 text-6xl sm:text-8xl font-black text-left text-[#DB3E3E] tracking-tighter">
                                            {formatPrice(p.price)}
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute top-0 right-0 w-24 h-24 bg-black group-hover:bg-[#DB3E3E] transition-colors" />
                            </div>
                        ))}
                    </div>
                </div>
                </div>
            </div>
        );
    }

    if (style === 'Futuristic Cyberpunk') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 font-mono text-left`}>
                <Overlay />
                <div className="mb-8 border-l-4 border-[#00FF41] pl-3 sm:pl-6 flex justify-between items-center flex-shrink-0">
                    <h2 className={s.heading + " !text-xl sm:!text-4xl !mb-0"}>{currentPage.sectionTitle}</h2>
                </div>
                <div className="flex-1 flex flex-col justify-center w-full">
                    <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto w-full pb-12 sm:pb-32">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className={s.card + " flex flex-col md:flex-row gap-6 sm:gap-8 p-6 sm:p-8 border-l-[8px] sm:border-l-[12px] border-[#00FF41] hover:bg-[#00FF41]/5 transition-all group"}>
                                {p.imageUrl && (
                                    <div className="w-full md:w-80 aspect-video overflow-hidden border-2 border-[#00FF41]/30 flex-shrink-0 group-hover:border-[#FF00FF] transition-colors bg-black">
                                        <img src={p.imageUrl} className="w-full h-full object-cover filter saturate-150 hue-rotate-[10deg] group-hover:hue-rotat-[-30deg] transition-all duration-700" alt={p.name} />
                                    </div>
                                )}
                            <div className="flex-1 flex flex-col justify-center">
                                <div className="flex justify-between items-start mb-4 gap-4">
                                     <div className="space-y-2">
                                        <div className="text-[10px] text-[#FF00FF] font-black uppercase tracking-[0.4em]">Product_ID: {p.id.slice(0, 8)}</div>
                                        <h3 className="text-3xl sm:text-5xl font-black uppercase leading-none text-left tracking-tighter">{p.name}</h3>
                                     </div>
                                     <div className="bg-[#00FF41] text-black px-4 py-2 text-2xl sm:text-4xl font-black whitespace-nowrap shadow-[8px_8px_0px_#FF00FF]">
                                        {formatPrice(p.price)}
                                    </div>
                                </div>
                                <p className="text-xs sm:text-sm opacity-60 mb-6 uppercase text-left leading-snug max-w-xl">{p.description}</p>
                                <ProductVariants variants={p.variants} accentClass="text-[#FF00FF] font-black" country={shop?.country} />
                                <div className="flex gap-2 h-1 mt-8">
                                    <div className="flex-1 bg-[#00FF41] opacity-60 h-full animate-pulse"></div>
                                    <div className="w-24 bg-[#FF00FF] h-full"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                </div>
            </div>
        );
    }

    if (style === 'Tropical Botanical') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 font-serif`}>
                <Overlay />
                {/* Decorative Leaves */}
                <div className="absolute -top-10 sm:-top-20 -right-10 sm:-right-20 w-32 sm:w-80 h-32 sm:h-80 bg-[#1E3F31]/5 rounded-full blur-3xl opacity-50" />
                <div className="absolute -bottom-10 sm:-bottom-20 -left-10 sm:-left-20 w-32 sm:w-96 h-32 sm:h-96 bg-[#D4A373]/5 rounded-full blur-3xl opacity-50" />
                
                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-8 sm:mb-16 text-center relative z-10 flex-shrink-0">
                        <div className="w-10 sm:w-16 h-[1px] bg-[#D4A373] mx-auto mb-3 sm:mb-4" />
                        <h2 className="text-2xl sm:text-5xl font-black italic tracking-tight text-[#1E3F31] capitalize mb-1 break-words">
                            {currentPage.sectionTitle}
                        </h2>
                        <p className="text-[7px] sm:text-[8px] uppercase tracking-[0.3em] sm:tracking-[0.4em] text-[#D4A373] font-bold">Curated Selection</p>
                    </div>
    
                    <div className="grid grid-cols-1 gap-12 sm:gap-20 pb-12 sm:pb-20 max-w-5xl mx-auto w-full relative z-10">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className="relative group">
                                <div className="flex flex-col md:flex-row gap-8 sm:gap-16 items-center">
                                    {p.imageUrl && (
                                        <div className="w-full md:w-1/2 aspect-[4/5] overflow-hidden rounded-t-[100px] sm:rounded-t-[200px] border-[8px] sm:border-[12px] border-[#1E3F31]/10 bg-white p-2 sm:p-4 shadow-2xl">
                                            <img src={p.imageUrl} className="w-full h-full object-cover rounded-t-[80px] sm:rounded-t-[160px] group-hover:scale-105 transition-transform duration-[2000ms]" alt={p.name} />
                                        </div>
                                    )}
                                <div className="flex-1 text-left md:text-left px-6">
                                    <div className="w-16 h-1 bg-[#D4A373] mb-8" />
                                    <h3 className="text-5xl sm:text-7xl font-bold italic mb-4 leading-none text-[#1E3F31] group-hover:text-[#D4A373] transition-colors">{p.name}</h3>
                                    <p className="text-base sm:text-lg opacity-60 uppercase tracking-[0.2em] mb-10 leading-snug">{p.description}</p>
                                    <div className="max-w-md">
                                        <ProductVariants variants={p.variants} accentClass="text-[#D4A373] font-black" country={shop?.country} />
                                    </div>
                                    <div className="mt-12 text-4xl sm:text-6xl font-black text-[#D4A373] border-t-2 border-[#1E3F31]/5 pt-8 inline-block">
                                        {formatPrice(p.price)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                </div>
            </div>
        );
    }

    if (style === 'Pop Art Bold') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12 lg:p-16`}>
                <Overlay />
                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-8 lg:mb-16 -rotate-1 relative z-10 text-center flex-shrink-0">
                        <h2 className="text-2xl sm:text-6xl lg:text-8xl font-sans font-black uppercase text-white tracking-tighter bg-black p-3 sm:p-6 inline-block shadow-[4px_4px_0px_#FF00FF] sm:shadow-[12px_12px_0px_#FF00FF] border-2 sm:border-4 border-white leading-none transform hover:scale-105 transition-transform duration-300 break-words max-w-full">
                            {currentPage.sectionTitle}
                        </h2>
                    </div>
                    <div className="pb-12 sm:pb-40 max-w-5xl mx-auto w-full">
                        <div className="grid grid-cols-1 gap-12 sm:gap-24">
                            {currentPage.products.map((p: Product) => (
                                <div key={p.id} className={s.card + " flex flex-col md:flex-row gap-8 sm:gap-12 p-6 sm:p-12 items-center hover:scale-[1.02] transition-transform duration-500 group relative"}>
                                    <div className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 bg-black text-white px-3 py-1 sm:px-6 sm:py-2 font-black italic -rotate-12 z-20 border-2 sm:border-4 border-white shadow-xl text-sm sm:text-xl">
                                        NEW ARRIVAL
                                    </div>
                                    {p.imageUrl && (
                                        <div className="w-full md:w-72 lg:w-96 aspect-square overflow-hidden border-[8px] sm:border-[12px] border-black shadow-[10px_10px_0px_#FF00FF] sm:shadow-[20px_20px_0px_#FF00FF] group-hover:shadow-[15px_15px_0px_#FF00FF] sm:group-hover:shadow-[30px_30px_0px_#FF00FF] transition-all duration-500">
                                            <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                                        </div>
                                    )}
                                <div className="flex-1 flex flex-col items-start text-left">
                                    <h3 className="text-5xl sm:text-8xl font-black uppercase italic -skew-x-12 tracking-tighter mb-6 leading-[0.8] group-hover:text-[#FF00FF] transition-colors">{p.name}</h3>
                                    <div className="bg-[#FF00FF] text-white px-8 py-3 inline-block font-black text-3xl sm:text-5xl -rotate-2 border-[6px] border-black mb-8 shadow-[10px_10px_0px_rgba(0,0,0,1)]">
                                        {formatPrice(p.price)}
                                    </div>
                                    <p className="text-lg font-black uppercase italic opacity-80 mb-8 leading-snug tracking-tighter border-l-8 border-black pl-6">{p.description || "A legendary masterpiece from our kitchen, crafted for true taste revolutionaries."}</p>
                                    <ProductVariants variants={p.variants} accentClass="text-black font-black" country={shop?.country} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                </div>
            </div>
        );
    }

    if (style === 'Tomoro Modern') {
        return (
            <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-6 sm:p-12`}>
                <Overlay />
                <div className="flex-1 flex flex-col justify-center">
                    <div className="mb-4 sm:mb-6 flex-shrink-0">
                       <div className="flex items-center gap-3 mb-2">
                           <Coffee className="w-5 h-5 sm:w-6 sm:h-6 text-[#F27D26]" />
                           <div className="h-px flex-1 bg-[#F27D26]/20" />
                       </div>
                       <h2 className={s.heading + " !mb-0 !text-2xl sm:!text-4xl break-words"}>{currentPage.sectionTitle}</h2>
                    </div>
      
                    <div className="flex flex-col divide-y divide-zinc-100 pb-12">
                        {currentPage.products.map((p: Product) => (
                            <div key={p.id} className="py-4 sm:py-6 flex gap-4 sm:gap-8 items-start text-left">
                                {p.imageUrl && (
                                <div className="w-16 h-16 sm:w-28 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden border border-zinc-100 flex-shrink-0 bg-zinc-50">
                                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} referrerPolicy="no-referrer" />
                                </div>
                                )}
                                <div className="flex-1 space-y-1 min-w-0">
                                <div className="flex justify-between items-start gap-4">
                                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight break-words whitespace-normal text-left">{p.name}</h3>
                                    <div className="text-base sm:text-lg font-black text-[#F27D26] whitespace-nowrap">
                                        {formatPrice(p.price)}
                                    </div>
                                </div>
                                <p className="text-[10px] sm:text-xs opacity-60 font-medium leading-tight max-w-md break-words whitespace-normal">{p.description}</p>
                                
                                {p.variants && p.variants.length > 0 && (
                                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 pt-2 border-t border-zinc-50">
                                        {p.variants.map(v => (
                                            <div key={v.id} className="flex items-center gap-1.5 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-100">
                                            <span className="text-[8px] font-black uppercase tracking-widest opacity-40">{v.name}</span>
                                            <span className="text-[9px] font-bold text-[#F27D26]">
                                                {formatPrice(v.price)}
                                            </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="mt-6 flex justify-between items-end border-t-2 border-[#F27D26] pt-4 flex-shrink-0">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Selection</p>
                      <p className="text-[10px] font-bold uppercase">{shop?.name}</p>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#F27D26]" />
                      <div className="w-2 h-2 rounded-full bg-[#F27D26]/60" />
                      <div className="w-2 h-2 rounded-full bg-[#F27D26]/30" />
                   </div>
                </div>
            </div>
        );
    }

    return (
      <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-10 sm:p-20`}>
         <Overlay />
         <div className="mb-8 sm:mb-12 flex-shrink-0">
            <h2 className={s.heading + " !text-2xl sm:!text-3xl"}>{currentPage.sectionTitle}</h2>
         </div>
 
         <div className="flex-1 overflow-hidden">
            <div className={`grid ${currentPage.ppp > 4 ? 'grid-cols-2 gap-4 sm:gap-8' : 'grid-cols-1 gap-6 sm:gap-8'}`}>
                {currentPage.products.map((p: Product) => (
                <div key={p.id} className={s.card}>
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center text-left sm:text-left">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
                            <img src={p.imageUrl} className="w-full h-full object-cover rounded-lg" alt={p.name} referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0 w-full text-left">
                            <h3 className="text-lg sm:text-xl font-bold mb-0.5 break-words whitespace-normal">{p.name}</h3>
                            <p className="text-[10px] sm:text-xs opacity-50 mb-1 break-words whitespace-normal">{p.description}</p>
                            <ProductVariants variants={p.variants} accentClass={s.accent} country={shop?.country} />
                            <div className="mt-2">
                                <span className={`font-black ${s.accent} text-base sm:text-lg`}>
                                    {formatPrice(p.price)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                ))}
            </div>
         </div>
      </div>
    );
  }

  if (currentPage.type === 'back') {
    return (
      <div className={`${PAGE_BASE_CLASS} ${s.bg} ${s.text} p-4 sm:p-12 items-center justify-center text-center`}>
         <Overlay />
         
         {/* Decorative background element */}
         <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-black/[0.02] to-transparent pointer-events-none" />
         
         <div className="max-w-2xl w-full space-y-4 sm:space-y-10 relative z-10 py-4 sm:py-12 px-4 flex flex-col justify-center">
            <div className="space-y-1 sm:space-y-3">
              <motion.div 
                initial={isExporting ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-0.5 sm:space-y-1"
              >
                <p className="text-[8px] sm:text-[11px] font-black uppercase tracking-[0.4em] opacity-40 leading-none mb-1">Visit Our Shop</p>
                <h1 className="text-2xl sm:text-5xl font-black italic tracking-tighter uppercase mb-1 sm:mb-2 leading-none text-primary break-words px-2">{shop?.name}</h1>
                <div className="h-1 w-10 sm:w-12 bg-primary mx-auto rounded-full mb-2 sm:mb-3" />
                <h2 className={`text-4xl sm:text-8xl font-black tracking-tighter scale-y-110 italic text-transparent bg-clip-text bg-gradient-to-b ${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'from-white/85 to-white/25' : 'from-black/75 to-black/20'} leading-none`}>FIND US</h2>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
                {(shop?.openingTime || shop?.closingTime) && (
                   <motion.div 
                     whileHover={{ y: -5 }}
                     className={`${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/10' : 'bg-white/80'} backdrop-blur-md p-4 sm:p-6 rounded-[24px] sm:rounded-[28px] border border-current/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-center`}
                   >
                     <p className="text-[9px] opacity-60 uppercase font-black tracking-widest mb-1.5">Hours</p>
                     <p className="text-base sm:text-xl font-black italic tracking-tight">{shop?.openingTime || '--:--'} - {shop?.closingTime || '--:--'}</p>
                   </motion.div>
                )}
                <motion.div 
                   whileHover={{ y: -5 }}
                   className={`${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/10' : 'bg-white/80'} backdrop-blur-md p-4 sm:p-6 rounded-[24px] sm:rounded-[28px] border border-current/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-center`}
                >
                  <p className="text-[9px] opacity-60 uppercase font-black tracking-widest mb-1.5">Instagram</p>
                  <p className="text-xs sm:text-base font-black italic tracking-tight break-all whitespace-normal">@{shop?.instagram?.replace('@', '')}</p>
               </motion.div>
               <motion.div 
                  whileHover={{ y: -5 }}
                  className={`${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/10' : 'bg-white/80'} backdrop-blur-md p-4 sm:p-6 rounded-[24px] sm:rounded-[28px] border border-current/10 shadow-sm hover:shadow-md transition-all flex flex-col justify-center`}
               >
                  <p className="text-[9px] opacity-60 uppercase font-black tracking-widest mb-1.5">WhatsApp</p>
                  <p className="text-xs sm:text-base font-black italic tracking-tight break-all whitespace-normal">{shop?.whatsapp}</p>
               </motion.div>
               {shop?.address && (
                  <motion.div 
                    whileHover={{ scale: 1.005 }}
                    className={`${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/10' : 'bg-white/80'} backdrop-blur-md p-5 sm:p-6 rounded-[28px] sm:rounded-[36px] border border-current/10 shadow-sm hover:shadow-md transition-all sm:col-span-3 space-y-4`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-[9px] opacity-60 uppercase font-black tracking-widest mb-1.5">Location</p>
                        <p className="text-xs sm:text-base font-bold leading-tight tracking-tight max-w-md break-words">{shop.address}</p>
                      </div>
                      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'} flex items-center justify-center shrink-0 ml-4`}>
                         <Store className="w-4 h-4" />
                      </div>
                    </div>
                    {shop?.latitude && shop?.longitude && (
                      <div className="h-24 sm:h-40 rounded-2xl overflow-hidden shadow-inner border border-black/[0.02]">
                        <MapPreview lat={shop.latitude} lng={shop.longitude} />
                      </div>
                    )}
                  </motion.div>
               )}
            </div>

            <div className="space-y-4 pt-1">
              {shop?.platforms && shop.platforms.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[8px] opacity-40 uppercase font-black tracking-[0.3em] leading-none">ORDER VIA DELIVERY APPS</p>
                    <div className="flex flex-wrap justify-center gap-2">
                    {shop.platforms.map(p => (
                      <span key={p} className={`px-4 py-1 ${s.bg.includes('black') || s.bg.includes('zinc-900') || s.bg.includes('#0A0A0A') || s.bg.includes('#050505') ? 'bg-white/10 text-white border border-white/20' : 'bg-black text-white'} text-[8px] sm:text-[9px] font-black italic rounded-full uppercase tracking-tighter shadow-md hover:scale-105 transition-transform cursor-default`}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex flex-col items-center gap-2 pt-4 pb-1">
                 <div className="w-10 h-px bg-current opacity-20" />
                 <div className="opacity-40 text-[7px] sm:text-[8px] uppercase font-black tracking-[0.4em]">
                    CREATED BY BRANDIN
                 </div>
              </div>
            </div>
         </div>
      </div>
    );
  }

  return null;
}
