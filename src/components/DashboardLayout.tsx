import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  BookOpen, 
  Sparkles, 
  Settings, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  Plus,
  ChevronDown,
  Instagram
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '@/lib/firebase';
import { useStore } from '@/store/useStore';
import { useState } from 'react';
import { translations } from '@/lib/translations';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Languages } from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { shop, shops, setShop, user, setUser, language, setLanguage } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isDemo = user?.email === 'demo@brandin.com';

  const t = translations[language];

  const TikTokIcon = ({ className }: { className?: string }) => (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );

  const menuItems = [
    { name: t.dashboard, icon: LayoutDashboard, path: '/dashboard' },
    { name: t.products, icon: ShoppingBag, path: '/products' },
    { name: t.catalog_gen, icon: BookOpen, path: '/catalogs' },
    { name: t.branding_strategy, icon: Sparkles, path: '/marketing' },
  ];

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
    }
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FDFDFB] flex relative overflow-hidden">
      {/* Subtle background grain/texture */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] contrast-150 grayscale" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-72 bg-white flex-col border-r border-border/60 z-20 relative">
        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20 transform -rotate-3 hover:rotate-0 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-2xl font-bold tracking-tight leading-none italic">BrandIn</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase mt-1">Design Studio</span>
              </div>
            </div>

            {/* Shop Switcher Dropdown */}
            <div className="mb-8">
               <DropdownMenu>
                  <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline" }), "w-full h-auto p-3 bg-accent/20 border-border/40 hover:bg-accent/40 rounded-2xl flex items-center gap-3 text-left transition-all")}>
                        <div className="w-9 h-9 rounded-xl bg-white shadow-sm border border-border/20 flex-shrink-0 overflow-hidden">
                           <img 
                              src={shop?.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${shop?.name}`} 
                              alt="Shop" 
                              className="w-full h-full object-cover"
                           />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="font-bold text-xs truncate leading-tight">{shop?.name}</p>
                           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{shop?.category}</p>
                        </div>
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 p-2 rounded-2xl bg-white border-border/60 shadow-xl z-[101]" align="start">
                     <div className="px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">My Shops</div>
                     <div className="max-h-60 overflow-y-auto space-y-1 my-1">
                        {shops.map((s) => (
                           <DropdownMenuItem 
                              key={s.id} 
                              onClick={() => setShop(s)}
                              className={`rounded-xl h-12 px-3 flex items-center gap-3 cursor-pointer ${s.id === shop?.id ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-accent'}`}
                           >
                              <div className="w-7 h-7 rounded-lg bg-white shadow-sm border border-border/20 flex-shrink-0 overflow-hidden">
                                 <img src={s.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${s.name}`} alt="Logo" className="w-full h-full object-cover" />
                              </div>
                              <span className="flex-1 truncate text-sm">{s.name}</span>
                              {s.id === shop?.id && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                           </DropdownMenuItem>
                        ))}
                     </div>
                     <div className="border-t border-border/40 mt-1 pt-1">
                        <DropdownMenuItem onClick={() => navigate('/create-shop')} className="rounded-xl h-12 px-3 flex items-center gap-3 cursor-pointer hover:bg-primary/10 text-primary font-bold">
                           <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
                              <Plus className="w-4 h-4" />
                           </div>
                           <span className="text-sm">Add New Shop</span>
                        </DropdownMenuItem>
                     </div>
                  </DropdownMenuContent>
               </DropdownMenu>
            </div>

            <nav className="space-y-1">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Button
                    key={item.name}
                    variant="ghost"
                    onClick={() => navigate(item.path)}
                    className={`w-full justify-start h-12 rounded-xl gap-3 px-4 transition-all duration-300 group ${
                      isActive 
                        ? 'bg-accent/80 text-foreground font-bold shadow-sm' 
                        : 'text-muted-foreground hover:bg-accent/40 hover:text-foreground'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-primary text-white' : 'bg-accent/50 group-hover:bg-primary/10 group-hover:text-primary'}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm">{item.name}</span>
                    {isActive && (
                      <motion.div 
                        layoutId="active-indicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                      />
                    )}
                  </Button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-8 border-t border-border/40 bg-accent/20">
           <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => navigate('/settings')} variant="outline" className="rounded-xl h-10 border-border/40 hover:bg-white text-xs gap-2">
                <Settings className="w-3.5 h-3.5" />
                <span>{t.settings}</span>
              </Button>
              <Button onClick={handleLogout} variant="outline" className="rounded-xl h-10 border-destructive/20 text-destructive hover:bg-destructive/5 text-xs gap-2">
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </Button>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[100dvh] overflow-hidden">
        {/* Top Header */}
        <header className="bg-white/40 backdrop-blur-xl border-b border-border/40 h-16 md:h-20 flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-12 flex-shrink-0 z-10 sticky top-0">
          <div className="lg:hidden flex items-center gap-3">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/20 transform -rotate-3">
                   <Sparkles className="w-5 h-5" />
                </div>
                <span className="font-heading text-lg font-bold tracking-tight italic">BrandIn</span>
             </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-6">
             <div>
                <h2 className="text-lg md:text-xl font-bold tracking-tight italic font-heading">{menuItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}</h2>
                <div className="h-0.5 w-6 md:w-8 bg-primary mt-0.5 rounded-full"></div>
             </div>
             
             <div className="flex items-center gap-2.5 px-4 py-1.5 bg-accent/50 rounded-xl border border-border/20 backdrop-blur-sm">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse flex-shrink-0"></div>
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-muted-foreground truncate max-w-[240px]">{shop?.name}</span>
                
                {(shop?.instagram || shop?.tiktok) && (
                  <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-border/40">
                    {shop?.instagram && (
                      <a 
                        href={shop.instagram.startsWith('http') ? shop.instagram : `https://instagram.com/${shop.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors"
                        title="Instagram"
                      >
                        <Instagram className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {shop?.tiktok && (
                      <a 
                        href={shop.tiktok.startsWith('http') ? shop.tiktok : `https://tiktok.com/@${shop.tiktok.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors"
                        title="TikTok"
                      >
                        <TikTokIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
             </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
             <Button variant="outline" className="rounded-xl h-9 md:h-10 px-3 md:px-5 gap-2 hidden md:flex border-primary/20 text-primary hover:bg-primary/5 font-semibold text-xs md:text-sm">
                <Sparkles className="w-3.5 h-3.5 md:w-4 h-4" />
                {t.branding_strategy}
             </Button>

             <div className="h-5 md:h-6 w-px bg-border/40 hidden md:block"></div>

             <DropdownMenu>
                <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full w-9 h-9 sm:w-10 sm:h-10 text-primary hover:text-primary hover:bg-primary/10")}>
                    <Languages className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-white border border-border/40 shadow-2xl rounded-2xl p-1.5 min-w-[140px] z-[101]">
                  <DropdownMenuItem onClick={() => setLanguage('en')} className={`rounded-xl h-10 px-3 cursor-pointer transition-all ${language === 'en' ? 'bg-primary text-primary-foreground font-bold' : 'text-slate-700 hover:bg-accent'}`}>
                    <div className="flex items-center justify-between w-full">
                       <span className="text-sm">{t.english}</span>
                       {language === 'en' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage('id')} className={`rounded-xl h-10 px-3 cursor-pointer transition-all mt-1 ${language === 'id' ? 'bg-primary text-primary-foreground font-bold' : 'text-slate-700 hover:bg-accent'}`}>
                    <div className="flex items-center justify-between w-full">
                       <span className="text-sm">{t.indonesian}</span>
                       {language === 'id' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
             </DropdownMenu>

             <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-accent/50 border border-border/40 flex items-center justify-center font-bold text-xs md:text-sm">
                {user?.displayName?.[0] || 'U'}
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto w-full pb-24 lg:pb-0">
           {isDemo && (
             <div className="bg-[#FFFBEB] dark:bg-amber-950/20 border-b border-amber-200/60 dark:border-amber-800/20 px-4 sm:px-6 md:px-8 lg:px-12 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-800 dark:text-amber-300">
               <div className="flex items-center gap-2.5 text-xs font-semibold leading-relaxed">
                 <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0 animate-pulse shadow-sm">
                   !
                 </div>
                 <span>
                   {language === 'id' 
                     ? "Mode Demo Aktif — Perubahan Anda hanya disimpan sementara di cache browser ini. Masuk dengan Google untuk membuka sinkronisasi database cloud & link Dynamic live secara permanen!" 
                     : "Demo Mode Active — Your changes are only temporarily saved in this browser cache. Sign in with Google to permanently unlock cloud database sync & dynamic live links!"}
                 </span>
               </div>
               <Button 
                 size="sm" 
                 onClick={handleLogout} 
                 className="bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-[11px] px-4 py-1.5 h-8 shrink-0 shadow-md shadow-amber-600/10 active:scale-95 transition-transform"
               >
                 {language === 'id' ? 'Masuk Sekarang' : 'Sign In Now'}
               </Button>
             </div>
           )}
           <div className="max-w-screen-2xl mx-auto p-4 sm:p-6 md:p-8 lg:p-12 scroll-smooth w-full">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {children}
              </motion.div>
           </div>
        </div>
      </main>

      {/* Bottom Navigation Bar - Mobile */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2">
         <div className="bg-white/80 backdrop-blur-2xl border border-border/40 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] rounded-[32px] h-20 flex items-center justify-around px-2">
            {menuItems.map((item) => {
               const isActive = location.pathname === item.path;
               return (
                  <button
                     key={item.path}
                     onClick={() => navigate(item.path)}
                     className="relative flex flex-col items-center justify-center gap-1 w-full h-full group"
                  >
                     <div className={cn(
                        "p-2.5 rounded-2xl transition-all duration-300",
                        isActive ? "bg-primary text-white scale-110 shadow-lg shadow-primary/20" : "text-muted-foreground group-hover:text-foreground"
                     )}>
                        <item.icon className="w-5 h-5" />
                     </div>
                     <span className={cn(
                        "text-[9px] font-bold uppercase tracking-[0.1em] transition-all",
                        isActive ? "text-primary opacity-100" : "text-muted-foreground opacity-60"
                     )}>
                        {item.name}
                     </span>
                     {isActive && (
                        <motion.div 
                           layoutId="active-indicator-mobile"
                           className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary"
                        />
                     )}
                  </button>
               );
            })}
            <button
               onClick={() => setIsMobileMenuOpen(true)}
               className="relative flex flex-col items-center justify-center gap-1 w-full h-full group"
            >
               <div className="p-2.5 rounded-2xl text-muted-foreground group-hover:text-foreground group-hover:bg-accent/50 transition-all">
                  <Menu className="w-5 h-5" />
               </div>
               <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground opacity-60">
                 More
               </span>
            </button>
         </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[100] lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-[280px] sm:w-[320px] h-full bg-white p-6 sm:p-8 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
               <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-primary w-6 h-6" />
                    <span className="font-heading text-xl font-bold italic">BrandIn</span>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="w-6 h-6" />
                  </Button>
               </div>

               {/* Mobile Shop Switcher */}
               <div className="mb-6">
                  <DropdownMenu>
                     <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline" }), "w-full h-auto p-2.5 sm:p-3 bg-accent/20 border-border/40 rounded-2xl flex items-center gap-3 text-left")}>
                           <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white shadow-sm border border-border/20 flex-shrink-0 overflow-hidden">
                              <img src={shop?.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${shop?.name}`} alt="Shop" className="w-full h-full object-cover" />
                           </div>
                           <div className="flex-1 min-w-0">
                              <p className="font-bold text-xs sm:text-sm truncate leading-tight">{shop?.name}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{shop?.category}</p>
                           </div>
                           <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                     </DropdownMenuTrigger>
                     <DropdownMenuContent className="w-[240px] sm:w-[280px] p-2 rounded-2xl bg-white border-border/60 shadow-xl z-[1001]" align="start">
                        <div className="max-h-60 overflow-y-auto space-y-1 my-1">
                           {shops.map((s) => (
                              <DropdownMenuItem 
                                 key={s.id} 
                                 onClick={() => {
                                    setShop(s);
                                    setIsMobileMenuOpen(false);
                                 }}
                                 className={`rounded-xl h-14 px-4 flex items-center gap-3 cursor-pointer ${s.id === shop?.id ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-accent'}`}
                              >
                                 <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-border/20 flex-shrink-0 overflow-hidden">
                                    <img src={s.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${s.name}`} alt="Logo" className="w-full h-full object-cover" />
                                 </div>
                                 <span className="flex-1 truncate text-sm">{s.name}</span>
                                 {s.id === shop?.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                              </DropdownMenuItem>
                           ))}
                        </div>
                        <div className="border-t border-border/40 mt-1 pt-1">
                           <DropdownMenuItem onClick={() => {
                              navigate('/create-shop');
                              setIsMobileMenuOpen(false);
                           }} className="rounded-xl h-14 px-4 flex items-center gap-3 cursor-pointer hover:bg-primary/10 text-primary font-bold">
                              <Plus className="w-5 h-5" />
                              <span className="text-sm">Add New Shop</span>
                           </DropdownMenuItem>
                        </div>
                     </DropdownMenuContent>
                  </DropdownMenu>
               </div>

               <nav className="flex-1 space-y-2">
                 {menuItems.map((item) => (
                    <Button
                      key={item.name}
                      variant={location.pathname === item.path ? 'default' : 'ghost'}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full justify-start h-12 rounded-2xl gap-4 px-4 text-sm font-bold"
                    >
                      <item.icon className="w-5 h-5" />
                      {item.name}
                    </Button>
                 ))}
                 <Button
                    variant={location.pathname === '/settings' ? 'default' : 'ghost'}
                    onClick={() => {
                      navigate('/settings');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start h-12 rounded-2xl gap-4 px-4 text-sm font-bold"
                  >
                    <Settings className="w-5 h-5" />
                    {t.settings}
                  </Button>
               </nav>

               <div className="pt-8 border-t border-border/40">
                  <Button onClick={handleLogout} variant="ghost" className="w-full justify-start h-12 rounded-2xl gap-4 text-destructive flex-shrink-0">
                    <LogOut className="w-6 h-6" />
                    Logout
                  </Button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
