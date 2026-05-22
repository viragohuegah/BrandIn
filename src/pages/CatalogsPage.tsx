import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { 
  Plus, 
  BookOpen, 
  ChevronRight, 
  Trash2, 
  Edit2, 
  Loader2,
  Share2,
  QrCode,
  Image as ImageIcon 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { translations } from '@/lib/translations';
import { db } from '@/lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { toast } from 'sonner';

export default function CatalogsPage() {
  const { catalogs, shop, language } = useStore();
  const navigate = useNavigate();
  const t = translations[language];
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDeleteCatalog = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!shop) return;

    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      toast.info('Click again to confirm deletion');
      setTimeout(() => setConfirmDeleteId(null), 3000);
      return;
    }

    setDeletingId(id);

    // Local fallback deletion check
    if ((shop as any).isLocalFallback || !db) {
      const { catalogs: currentCatalogs, setCatalogs } = useStore.getState();
      setCatalogs(currentCatalogs.filter(c => c.id !== id));
      toast.success('Catalog deleted successfully');
      setDeletingId(null);
      setConfirmDeleteId(null);
      return;
    }

    try {
      await deleteDoc(doc(db, `shops/${shop.id}/catalogs`, id));
      toast.success('Catalog deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete catalog');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold italic tracking-tight">{t.catalog_gen}</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage and organize your generated business booklets</p>
          </div>
          <Button 
            onClick={() => navigate('/manage-catalog')}
            className="rounded-2xl h-14 px-8 bg-primary text-white shadow-xl cinematic-shadow font-bold gap-2"
          >
            <Plus className="w-5 h-5" />
            {t.add_catalog}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {/* Create New Card */}
          <motion.div 
            whileHover={{ y: -8 }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card 
              className="rounded-[44px] border-2 border-dashed border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all cursor-pointer h-full flex flex-col items-center justify-center p-12 text-center group min-h-[400px]"
              onClick={() => navigate('/manage-catalog')}
            >
               <div className="w-20 h-20 rounded-3xl bg-white shadow-xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  <Plus className="w-10 h-10" />
               </div>
               <h3 className="text-2xl font-bold italic font-heading mb-2">{t.add_catalog}</h3>
               <p className="text-sm text-muted-foreground opacity-60 leading-relaxed">Start fresh and create a beautiful new catalog for your boutique.</p>
            </Card>
          </motion.div>

          {catalogs.map((catalog, i) => (
            <motion.div 
              key={catalog.id} 
              whileHover={{ y: -8 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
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
                             const styleQuery = catalog.style || catalog.themeMode
                               ? `?style=${encodeURIComponent(catalog.style || '')}&themeMode=${catalog.themeMode || 'light'}`
                               : '';
                             const shareUrl = `${window.location.origin}/catalog/${shop?.id}/${catalog.id}${styleQuery}`;
                             if (navigator.share) {
                               navigator.share({
                                 title: catalog.name,
                                 url: shareUrl
                               }).catch(() => {});
                             } else {
                               navigator.clipboard.writeText(shareUrl);
                               toast.success('Link copied to clipboard');
                             }
                           }}
                         >
                           <Share2 className="w-5 h-5" />
                         </Button>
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

          {catalogs.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <div className="w-24 h-24 bg-accent rounded-full mx-auto flex items-center justify-center text-muted-foreground mb-6">
                <BookOpen size={48} />
              </div>
              <h3 className="text-2xl font-bold italic mb-2">No catalogs created yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">Ready to showcase your products in a professional layout? Create your first catalog now.</p>
              <Button 
                onClick={() => navigate('/manage-catalog')}
                variant="outline"
                className="rounded-2xl h-12 px-8 font-bold"
              >
                Get Started
              </Button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
