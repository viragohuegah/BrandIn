import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { translations } from '@/lib/translations';
import { 
  Plus, 
  ArrowRight, 
  ShoppingBag, 
  BookOpen, 
  Sparkles, 
  TrendingUp,
  ChevronRight,
  Image as ImageIcon,
  Edit2,
  Trash2,
  Loader2,
  Megaphone,
  Instagram,
  Store,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { DesignRenderer } from '@/components/DesignRenderer';
import React, { useState } from 'react';

export default function DashboardPage() {
  const { shop, products, catalogs, marketingAssets, language } = useStore();
  const navigate = useNavigate();
  const t = translations[language];
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDeleteCatalog = async (e: React.MouseEvent, catalogId: string) => {
    e.stopPropagation();
    if (!shop || !db) return;
    
    if (confirmDeleteId !== catalogId) {
      setConfirmDeleteId(catalogId);
      toast.info('Click again to confirm deletion');
      // Reset after 3 seconds
      setTimeout(() => setConfirmDeleteId(null), 3000);
      return;
    }

    setDeletingId(catalogId);
    const path = `shops/${shop.id}/catalogs/${catalogId}`;
    try {
      await deleteDoc(doc(db, path)).catch(err => handleFirestoreError(err, OperationType.DELETE, path));
      toast.success('Catalog deleted successfully');
      setConfirmDeleteId(null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete catalog');
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    { label: t.total_products, value: products.length, icon: ShoppingBag, color: 'bg-orange-50 text-[#F27D26]' },
    { label: t.catalogs_created, value: catalogs.length, icon: BookOpen, color: 'bg-stone-50 text-stone-600' },
    { label: t.marketing_materials, value: marketingAssets.length, icon: Sparkles, color: 'bg-primary/10 text-primary' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-10">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-heading font-bold italic tracking-tight text-[#2A2A2A]">{t.hello}, {shop?.name} 👋</h1>
            <p className="text-[#7A7A60] text-sm md:text-base">{t.ready_to_create}</p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
             <Button 
                variant="outline"
                onClick={() => navigate('/products')} 
                className="w-full sm:w-auto h-11 md:h-14 px-4 md:px-8 rounded-xl md:rounded-2xl bg-white border border-border text-foreground hover:bg-accent shadow-sm gap-2 font-bold text-xs md:text-sm"
             >
               <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
               Manage Products
             </Button>
             <Button 
                onClick={() => navigate('/manage-catalog')} 
                className="w-full sm:w-auto h-11 md:h-14 px-4 md:px-8 rounded-xl md:rounded-2xl bg-primary text-white shadow-lg cinematic-shadow gap-2 font-bold text-xs md:text-sm"
             >
               <Plus className="w-4 h-4 md:w-5 md:h-5" />
               {t.catalog_gen}
             </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-5xl">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border-border/40 rounded-[24px] md:rounded-[32px] shadow-sm hover:shadow-md transition-all overflow-hidden bg-white group">
                <CardContent className="p-5 md:p-8">
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${stat.color}`}>
                      <stat.icon className="w-6 h-6 md:w-8 md:h-8" />
                    </div>
                    <div>
                      <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">{stat.label}</p>
                      <h3 className="text-2xl md:text-3xl font-heading font-bold tracking-tight italic">{stat.value}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Hero Action */}
        <div className="grid grid-cols-1 gap-8">
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="bg-secondary text-white border-none rounded-[32px] md:rounded-[48px] shadow-2xl overflow-hidden relative group">
               <div className="absolute top-0 right-0 p-8 opacity-5 md:opacity-10 transform translate-x-12 -translate-y-12 scale-[1.5] md:scale-[2.5] text-primary pointer-events-none">
                  <Sparkles size={200} />
               </div>
               <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 md:gap-12">
                  <div className="flex-1 space-y-4 md:space-y-6">
                    <div className="inline-flex items-center gap-2 md:gap-3 text-[10px] md:text-sm font-bold uppercase tracking-widest text-[#F27D26] px-3 md:px-4 py-1.5 md:py-2 bg-white/5 rounded-full backdrop-blur-sm">
                      <Sparkles className="w-3 h-3 md:w-4 md:h-4" />
                      {t.system_ready}
                    </div>
                    <div>
                      <CardTitle className="text-2xl md:text-3xl font-heading font-bold italic mb-3 md:mb-4">{t.generate_booklet}</CardTitle>
                      <CardDescription className="text-white/60 text-sm md:text-base leading-relaxed max-w-xl">
                        {t.catalog_description}
                      </CardDescription>
                    </div>
                  </div>
                  <Button onClick={() => navigate('/generate')} className="w-full md:w-auto bg-primary text-white hover:bg-primary/90 rounded-[20px] md:rounded-[24px] px-8 md:px-10 h-14 font-bold text-base md:text-lg shadow-xl shadow-primary/20 transition-all">
                    Start Creation <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
               </div>
            </Card>
          </motion.div>
        </div>

        {/* Catalogs Section */}
        <section className="space-y-6 md:space-y-8">
          <div className="flex items-center justify-between px-2">
             <h2 className="text-xl md:text-3xl font-bold font-heading text-[#2A2A2A]">{t.recent_catalogs}</h2>
             <Button variant="ghost" className="gap-2 text-primary font-bold hover:bg-primary/5 text-xs md:text-sm" onClick={() => navigate('/catalogs')}>
               {t.view_all}
               <ChevronRight className="w-4 h-4" />
             </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
             {/* Add New Catalog Card */}
             <motion.div 
               whileHover={{ y: -8, scale: 1.02 }}
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="h-full"
             >
                <Card 
                  className="rounded-[32px] md:rounded-[44px] border-2 border-dashed border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all cursor-pointer h-full flex flex-col items-center justify-center p-8 md:p-12 text-center group min-h-[300px] md:min-h-[360px]"
                  onClick={() => navigate('/manage-catalog')}
                >
                   <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-white shadow-xl flex items-center justify-center text-primary mb-4 md:mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                      <Plus className="w-8 h-8 md:w-10 md:h-10" />
                   </div>
                   <h3 className="text-xl md:text-2xl font-bold italic font-heading mb-2">Create New</h3>
                   <p className="text-xs md:text-sm text-muted-foreground opacity-60 leading-relaxed px-4">Design a fresh catalog for your seasonal collection</p>
                </Card>
             </motion.div>
             {catalogs.slice(0, 3).map((catalog, i) => (
                <motion.div key={catalog.id} whileHover={{ y: -5 }}>
                  <Card 
                    className="rounded-[44px] border-none overflow-hidden cursor-pointer group glass shadow-lg hover:shadow-2xl transition-all h-full"
                    onClick={() => navigate(`/preview/${catalog.id}`)}
                  >
                    <div className="aspect-[3/4] bg-accent relative overflow-hidden">
                       <div className="absolute inset-0 flex items-center justify-center">
                          {catalog.coverImageUrl ? (
                            <img 
                              src={catalog.coverImageUrl} 
                              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                              alt={catalog.name} 
                              referrerPolicy="no-referrer" 
                            />
                          ) : (
                            <div className="text-primary/20">
                              <ImageIcon size={64} />
                            </div>
                          )}
                       </div>
                       <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-8 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-all duration-500">
                          <div className="flex justify-end gap-3 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                             <Button 
                               size="sm" 
                               variant="outline"
                               className="bg-white/20 border-white/20 text-white hover:bg-white/40 backdrop-blur-xl rounded-2xl h-12 w-12 p-0 shadow-lg"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 navigate(`/manage-catalog/${catalog.id}`);
                               }}
                             >
                               <Edit2 className="w-5 h-5" />
                             </Button>
                             <Button 
                               size="sm" 
                               variant="ghost"
                               disabled={deletingId === catalog.id}
                               className={`${confirmDeleteId === catalog.id ? 'bg-red-600' : 'bg-red-500/30'} text-white hover:bg-red-600 backdrop-blur-xl rounded-2xl h-12 w-12 p-0 transition-all shadow-lg`}
                               onClick={(e) => handleDeleteCatalog(e, catalog.id)}
                             >
                               {deletingId === catalog.id ? <Loader2 className="w-5 h-5 animate-spin" /> : confirmDeleteId === catalog.id ? <Trash2 className="w-5 h-5 animate-pulse" /> : <Trash2 className="w-5 h-5" />}
                             </Button>
                          </div>
                          
                          <div className="space-y-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                             <p className="font-bold text-2xl text-white tracking-tight leading-tight drop-shadow-md">{catalog.name}</p>
                             <Button 
                               size="lg" 
                               className="w-full bg-white text-primary hover:bg-primary hover:text-white rounded-2xl font-bold h-12 shadow-xl"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 navigate(`/preview/${catalog.id}`);
                               }}
                             >
                               View Catalog
                             </Button>
                          </div>
                       </div>
                    </div>
                    <CardContent className="p-6">
                       <div className="flex items-center justify-between mb-3">
                          <p className="font-bold text-xl truncate tracking-tight">{catalog.name}</p>
                       </div>
                       <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-40">
                          <span className="bg-accent/50 px-2 py-1 rounded-lg">{catalog.sections.length} Sections</span>
                          <span>•</span>
                          <span className="bg-accent/50 px-2 py-1 rounded-lg">{catalog.sections.reduce((acc, s) => acc + s.productIds.length, 0)} Items</span>
                       </div>
                    </CardContent>
                  </Card>
                </motion.div>
             ))}

          </div>
        </section>

        {/* Marketing Generator Section */}
        <section className="space-y-6 md:space-y-8">
          <div className="flex items-center justify-between px-2">
             <h2 className="text-xl md:text-3xl font-bold font-heading text-[#2A2A2A]">{t.marketing_gen}</h2>
             <Button variant="ghost" className="gap-2 text-primary font-bold hover:bg-primary/5 text-xs md:text-sm" onClick={() => navigate('/marketing')}>
               {t.view_all}
               <ChevronRight className="w-4 h-4" />
             </Button>
          </div>
          
          <div className="bg-primary/5 rounded-[32px] md:rounded-[48px] p-8 md:p-12 relative overflow-hidden group">
             <div className="absolute right-0 top-0 p-12 opacity-5 transform translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform">
                <Sparkles size={300} className="text-primary" />
             </div>
             <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="space-y-4 md:space-y-6">
                   <h3 className="text-2xl md:text-4xl font-heading font-bold italic">{t.generate_marketing}</h3>
                   <p className="text-[#7A7A60] text-sm md:text-lg max-w-md">
                      {t.marketing_desc}
                   </p>
                   <Button 
                      onClick={() => navigate('/marketing')}
                      className="w-full md:w-auto h-12 md:h-14 truncate px-6 md:px-8 rounded-xl md:rounded-2xl bg-primary text-white shadow-xl cinematic-shadow gap-2 font-bold transform hover:scale-105 transition-all text-xs md:text-sm"
                   >
                      <Megaphone className="w-4 h-4 md:w-5 md:h-5" />
                      Design Your Assets
                   </Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-4">
                      <div className="aspect-square rounded-2xl md:rounded-3xl bg-white shadow-xl p-4 md:p-6 flex flex-col items-center justify-center text-center gap-2 md:gap-3 transform hover:rotate-3 transition-all">
                         <Store className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                         <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-40">Shop Banners</p>
                      </div>
                      <div className="aspect-[3/4] rounded-2xl md:rounded-3xl bg-secondary shadow-xl flex items-center justify-center p-4 md:p-6 text-white text-center transform hover:-rotate-2 transition-all">
                         <p className="text-[10px] md:text-xs font-bold leading-tight">MENUS & POSTERS</p>
                      </div>
                   </div>
                   <div className="space-y-4 pt-6 md:pt-8">
                      <div className="aspect-[3/4] rounded-2xl md:rounded-3xl bg-primary shadow-xl flex items-center justify-center p-4 md:p-6 text-white text-center transform hover:rotate-2 transition-all">
                         <Instagram className="w-8 h-8 md:w-10 md:h-10 text-white" />
                      </div>
                      <div className="aspect-square rounded-2xl md:rounded-3xl bg-white shadow-xl p-4 md:p-6 flex flex-col items-center justify-center text-center gap-2 md:gap-3 transform hover:-rotate-3 transition-all">
                         <Calendar className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                         <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-40">Campaigns</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </section>

        {/* Marketing Assets Section */}
        {marketingAssets.length > 0 && (
          <section className="space-y-6 md:space-y-8">
            <div className="flex items-center justify-between px-2">
               <h2 className="text-xl md:text-3xl font-bold font-heading text-[#2A2A2A]">{t.marketing_materials}</h2>
               <Button variant="ghost" className="gap-2 text-primary font-bold hover:bg-primary/5 text-xs md:text-sm" onClick={() => navigate('/marketing')}>
                 {t.view_all}
                 <ChevronRight className="w-4 h-4" />
               </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
               {marketingAssets.slice(0, 4).map((asset, i) => (
                 <motion.div 
                   key={asset.id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: i * 0.1 }}
                 >
                    <Card 
                      className="rounded-[24px] md:rounded-[32px] border-none shadow-sm hover:shadow-md transition-all overflow-hidden bg-white group" 
                    >
                       <div className={`relative ${asset.type.includes('Banner') ? 'aspect-video' : 'aspect-square'} bg-accent/20 overflow-hidden`}>
                           {asset.layout ? (
                             <DesignRenderer layout={asset.layout} className="w-full h-full" />
                           ) : (
                             <img 
                               src={asset.imageUrl} 
                               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                               alt={asset.title}
                               referrerPolicy="no-referrer"
                             />
                           )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                             <Button variant="secondary" size="sm" className="rounded-full font-bold">View Asset</Button>
                          </div>
                       </div>
                       <CardContent className="p-4 md:p-5">
                          <p className="font-bold text-sm md:text-base truncate mb-1">{asset.title}</p>
                          <div className="flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{asset.type}</p>
                          </div>
                       </CardContent>
                    </Card>
                 </motion.div>
               ))}
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
