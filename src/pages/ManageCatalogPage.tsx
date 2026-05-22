import { useState, useMemo, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { motion, Reorder, useDragControls } from 'motion/react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  ArrowRight,
  Layout,
  Search,
  CheckCircle2,
  Package,
  BookOpen,
  Wand2,
  Loader2,
  Save,
  ImagePlus,
  Sparkles as SparklesIcon,
  Trash,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { useNavigate, useParams } from 'react-router-dom';
import { CatalogSection, Product } from '@/types';
import { translations } from '@/lib/translations';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { ai, MODELS } from '@/lib/gemini';
import { getFallbackCatalogCover } from '@/lib/unsplashFallbacks';

function SortableProduct({ id, product, onRemove }: { id: string, product: Product, onRemove: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.4 : 1,
    scale: isDragging ? 1.05 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className="relative group/prod aspect-square rounded-[20px] overflow-hidden bg-accent border border-border/20 cursor-grab active:cursor-grabbing transition-shadow hover:shadow-lg"
    >
      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none">
         <p className="text-xs font-bold text-white truncate drop-shadow-md">{product.name}</p>
      </div>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-2 right-2 w-7 h-7 bg-white/20 hover:bg-destructive backdrop-blur-md text-white rounded-full flex items-center justify-center opacity-0 group-hover/prod:opacity-100 transition-all z-10 border border-white/30"
      >
         <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function SectionItem({ 
  section, 
  idx, 
  products, 
  updateSectionTitle, 
  removeSection, 
  toggleProductInSection,
  handleProductReorder,
  sensors
}: { 
  section: CatalogSection, 
  idx: number, 
  products: Product[], 
  updateSectionTitle: (id: string, title: string) => void,
  removeSection: (id: string) => void,
  toggleProductInSection: (sid: string, pid: string) => void,
  handleProductReorder: (sid: string, e: DragEndEvent) => void,
  sensors: any
}) {
  const dragControls = useDragControls();

  return (
    <Reorder.Item 
      key={section.id} 
      value={section}
      dragListener={false}
      dragControls={dragControls}
      className="relative"
    >
       <Card className="rounded-[40px] border-none shadow-sm ring-1 ring-border bg-white overflow-hidden group/section transition-all hover:shadow-md">
          <CardHeader className="p-6 bg-white flex flex-row items-center justify-between gap-4 border-b border-accent/30">
             <div className="flex items-center gap-4 flex-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-50 text-primary text-sm font-bold shadow-sm">
                   {String(idx + 1).padStart(2, '0')}
                </div>
                <div 
                  onPointerDown={(e) => dragControls.start(e)}
                  className="p-2 -m-2 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-primary transition-colors"
                >
                  <GripVertical className="w-5 h-5 flex-shrink-0" />
                </div>
                <Input 
                   value={section.title}
                   onChange={e => updateSectionTitle(section.id, e.target.value)}
                   className="font-bold text-xl bg-transparent border-none p-0 h-auto focus-visible:ring-0 shadow-none focus-visible:border-primary/20"
                />
             </div>
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => removeSection(section.id)}
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-xl transition-colors"
             >
                <Trash2 className="w-5 h-5" />
             </Button>
          </CardHeader>
          <CardContent className="p-8 min-h-[160px]">
             {section.productIds.length > 0 ? (
               <DndContext 
                 sensors={sensors}
                 collisionDetection={closestCenter}
                 onDragEnd={(e) => handleProductReorder(section.id, e)}
               >
                 <SortableContext 
                   items={section.productIds}
                   strategy={rectSortingStrategy}
                 >
                   <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                      {section.productIds.map(pid => {
                        const product = products.find(p => p.id === pid);
                        if (!product) return null;
                        return (
                          <SortableProduct 
                            key={pid} 
                            id={pid} 
                            product={product} 
                            onRemove={() => toggleProductInSection(section.id, pid)}
                          />
                        );
                      })}
                   </div>
                 </SortableContext>
               </DndContext>
             ) : (
               <div className="flex flex-col items-center justify-center text-muted-foreground h-32 border-2 border-dashed border-border/20 rounded-[32px] bg-accent/5">
                  <Layout className="w-8 h-8 opacity-20 mb-2" />
                  <p className="text-sm font-medium">Select products from the right panel to populate this section</p>
               </div>
             )}
          </CardContent>
       </Card>
    </Reorder.Item>
  );
}

export default function ManageCatalogPage() {
  const { shop, products, catalogs, language, user } = useStore();
  const isDemo = user?.email === 'demo@brandin.com';
  const navigate = useNavigate();
  const { catalogId } = useParams();
  const t = translations[language];
  const [sections, setSections] = useState<CatalogSection[]>([]);
  const [coverTitle, setCoverTitle] = useState('');
  const [coverSubtitle, setCoverSubtitle] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('cover');
  const [pageSize, setPageSize] = useState<'A4' | 'A5' | 'Square'>('A4');
  const [productsPerPage, setProductsPerPage] = useState(4);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteCatalog = async () => {
    if (!catalogId || !shop || !db) return;
    
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      toast.info('Click the trash icon again to confirm deletion');
      setTimeout(() => setShowDeleteConfirm(false), 3000);
      return;
    }

    setIsDeleting(true);
    try {
      const path = `shops/${shop.id}/catalogs/${catalogId}`;
      await deleteDoc(doc(db, path));
      toast.success('Catalog deleted successfully');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete catalog');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  // Load catalog if editing
  useEffect(() => {
    if (catalogId && catalogs.length > 0) {
      const existing = catalogs.find(c => c.id === catalogId);
      if (existing) {
        setSections(existing.sections);
        setCoverTitle(existing.coverTitle || existing.name || '');
        setCoverSubtitle(existing.coverSubtitle || '');
        setCoverImageUrl(existing.coverImageUrl || '');
        if (existing.pageSize) setPageSize(existing.pageSize as any);
        if (existing.productsPerPage) setProductsPerPage(existing.productsPerPage);
      }
    } else if (shop && !catalogId) {
       // Defaults for new catalog
       setCoverTitle(shop.name);
       setCoverSubtitle(shop.description ? shop.description.slice(0, 100) : '');
    }
  }, [catalogId, catalogs, shop]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addSection = () => {
    const newSection: CatalogSection = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Section',
      productIds: []
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
  };

  const updateSectionTitle = (id: string, title: string) => {
    setSections(sections.map(s => s.id === id ? { ...s, title } : s));
  };

  const toggleProductInSection = (sectionId: string, productId: string) => {
    if (sectionId === '_cover') {
      const product = products.find(p => p.id === productId);
      if (product) {
        setCoverImageUrl(product.imageUrl);
        setCoverTitle(product.name);
        if (product.description) setCoverSubtitle(product.description.slice(0, 150));
        toast.success('Updated cover with product details!');
      }
      return;
    }

    setSections(sections.map(s => {
      if (s.id === sectionId) {
        const productIds = s.productIds.includes(productId)
          ? s.productIds.filter(id => id !== productId)
          : [...s.productIds, productId];
        return { ...s, productIds };
      }
      return s;
    }));
  };

  const handleProductReorder = (sectionId: string, event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSections((prev) => 
        prev.map(s => {
          if (s.id === sectionId) {
            const oldIndex = s.productIds.indexOf(active.id as string);
            const newIndex = s.productIds.indexOf(over.id as string);
            return {
              ...s,
              productIds: arrayMove(s.productIds, oldIndex, newIndex)
            };
          }
          return s;
        })
      );
    }
  };

  const handleSaveCatalog = async (shouldRedirect = true) => {
    if (!shop) return;
    if (sections.length === 0 || sections.every(s => s.productIds.length === 0)) {
      toast.error('Please add at least one product to a section.');
      return;
    }
    
    if (shouldRedirect) setIsGenerating(true);
    else setIsSaving(true);

    try {
      const catalogData: any = {
        name: coverTitle || 'Untitled Catalog',
        sections,
        coverTitle,
        coverSubtitle,
        coverImageUrl,
        pageSize,
        productsPerPage,
        updatedAt: serverTimestamp(),
      };

      // Local fallback checking
      if ((shop as any).isLocalFallback || !db) {
        let id = catalogId;
        const { catalogs: currentCatalogs, setCatalogs } = useStore.getState();
        // Since we are save locally, convert timestamps to standard dates
        const fallbackCatalogData = {
          ...catalogData,
          updatedAt: new Date().toISOString()
        } as any;
        
        if (id) {
          const updated = currentCatalogs.map(c => 
            c.id === id ? { ...c, ...fallbackCatalogData } : c
          );
          setCatalogs(updated);
          toast.success('Catalog updated locally!');
        } else {
          id = 'catalog-local-' + Date.now();
          const newCatalog = {
            ...fallbackCatalogData,
            id,
            shopId: shop.id,
            createdAt: new Date().toISOString()
          } as any;
          setCatalogs([...currentCatalogs, newCatalog]);
          toast.success('Catalog saved locally!');
        }
        
        if (shouldRedirect) {
          navigate(`/preview/${id}`);
        } else {
          navigate('/dashboard');
        }
        setIsGenerating(false);
        setIsSaving(false);
        return;
      }

      if (!db) throw new Error('Database not connected');
      
      let id = catalogId;
      const path = `shops/${shop.id}/catalogs`;

      if (id) {
        // Update existing
        const docRef = doc(db, path, id);
        await updateDoc(docRef, catalogData);
        toast.success('Catalog updated!');
      } else {
        // Create new
        const resp = await addDoc(collection(db, path), {
          ...catalogData,
          shopId: shop.id,
          createdAt: serverTimestamp(),
        });
        id = resp.id;
        toast.success('Catalog saved!');
        if (!shouldRedirect) {
          navigate(`/manage-catalog/${id}`, { replace: true });
        }
      }
      
      if (shouldRedirect) {
        navigate(`/preview/${id}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      const path = `shops/${shop.id}/catalogs${catalogId ? `/${catalogId}` : ''}`;
      handleFirestoreError(err, catalogId ? OperationType.UPDATE : OperationType.CREATE, path);
      // toast.error('Failed to save catalog.'); // handleFirestoreError throws
    } finally {
      setIsGenerating(false);
      setIsSaving(false);
    }
  };

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    });
  };

  const generateCoverImage = async () => {
    if (!prompt) {
      toast.error('Please enter a description for the cover image.');
      return;
    }
    
    setIsGeneratingImage(true);
    try {
      // 1. Generate Title and Subtitle from keywords
      try {
        const textResponse = await ai.models.generateContent({
          model: MODELS.text,
          contents: {
            parts: [{
              text: `Berdasarkan Brand Identity:
              Nama Bisnis: "${shop?.name}"
              Kategori: "${shop?.category}"
              Deskripsi/Biografi: "${shop?.description}"
              Tone & Style: "${shop?.stylePreset || 'Modern & Professional'}"
              
              Kata kunci/Input dari user: "${prompt}"

              Tugas: 
              1. Buatkan JUDUL UTAMA katalog yang sangat menarik. PRIORITASKAN ide dari "Kata kunci/Input dari user" di atas, namun tetap selaraskan dengan Brand Identity.
              2. Buatkan SUB-JUDUL yang puitis atau deskriptif singkat.
              
              Format output harus dalam JSON murni: { "title": "...", "subtitle": "..." }. 
              Pastikan tone bahasa SANGAT KONSISTEN dengan karakter bisnis.
              Bahasa: ${language === 'id' ? 'Indonesia' : 'Inggris'}.`
            }]
          }
        });
        
        const candidate = textResponse.candidates?.[0];
        if (candidate?.content?.parts?.[0]?.text) {
          const text = candidate.content.parts[0].text;
          const cleanJson = text.replace(/```json|```/g, '').trim();
          const { title, subtitle } = JSON.parse(cleanJson);
          if (title) setCoverTitle(title);
          if (subtitle) setCoverSubtitle(subtitle);
        }
      } catch (textErr) {
        console.error("Text generation failed", textErr);
      }

      // 2. Generate Image
      const response = await ai.models.generateContent({
        model: MODELS.image,
        contents: {
          parts: [
            {
              text: `A professional, high-end commercial catalog cover image for "${shop?.name}", a ${shop?.category} business. 
              Brand Essence: ${shop?.description}. 
              Visual Style: ${shop?.stylePreset || 'aesthetic, minimalist, clean layout'}. 
              Mood: Professional, consistent with brand identity.
              Context: ${prompt}`,
            },
          ],
        },
      });

      let b64 = '';
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          b64 = part.inlineData.data;
          break;
        }
      }

      if (b64) {
        const rawUrl = `data:image/png;base64,${b64}`;
        const compressed = await compressImage(rawUrl);
        setCoverImageUrl(compressed);
        toast.success('Cover image generated!');
      } else {
        throw new Error('No image returned from system');
      }
    } catch (err: any) {
      console.warn("AI image generation failed, falling back to brand stock:", err);
      try {
        const fallbackUrl = getFallbackCatalogCover(shop?.name || "", shop?.category || "");
        setCoverImageUrl(fallbackUrl);
        
        // Also provide dynamic titles if they are still empty
        if (!coverTitle) {
          setCoverTitle(`Katalog Produk ${shop?.name || ""}`);
        }
        if (!coverSubtitle) {
          setCoverSubtitle("Koleksi Pilihan & Produk Unggulan");
        }
        
        toast.info("Selected an elegant catalog background stock photo as a fallback.");
      } catch (fallbackErr) {
        toast.error(err.message || 'Failed to generate image. Please try again.');
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-32">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3">
               <h1 className="text-4xl font-heading font-bold italic tracking-tight">{t.catalog_gen}</h1>
               <div className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest">
                  {activeTab === 'cover' ? 'Step 1: Identity' : 'Step 2: Curation'}
               </div>
            </div>
            <p className="text-muted-foreground font-medium mt-1">
               {activeTab === 'cover' ? 'Define the look and title of your catalog' : 'Organize items and sections for your pages'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {catalogId && (
              <Button 
                variant="ghost"
                disabled={isDeleting || isSaving || isGenerating}
                onClick={handleDeleteCatalog} 
                className={`h-14 px-4 rounded-2xl transition-all ${showDeleteConfirm ? 'bg-red-600 text-white hover:bg-red-700' : 'text-destructive hover:bg-destructive/5 hover:text-destructive'} gap-2`}
              >
                {isDeleting ? <Loader2 className="animate-spin w-5 h-5" /> : <Trash className={`w-5 h-5 ${showDeleteConfirm ? 'animate-pulse' : ''}`} />}
              </Button>
            )}

            <Button 
              variant="outline"
              disabled={isSaving || isGenerating || sections.length === 0}
              onClick={() => handleSaveCatalog(false)} 
              className="h-14 px-6 rounded-2xl bg-white border border-border text-foreground hover:bg-accent shadow-sm gap-2 font-bold"
            >
              {isSaving ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
              Save Draft
            </Button>

            <Button 
              disabled={isGenerating || isSaving || sections.length === 0}
              onClick={() => handleSaveCatalog(true)} 
              className="h-14 px-8 rounded-2xl bg-primary text-white shadow-xl cinematic-shadow gap-3 font-bold"
            >
              {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Wand2 className="w-5 h-5" />}
              {catalogId ? 'Update & Preview' : 'Finish & Generate'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Editor Area with Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="xl:col-span-8 space-y-1">
             <TabsList className="mb-6 h-16 p-2 bg-accent/30 rounded-[24px] w-full max-w-lg border border-border/20">
                <TabsTrigger value="cover" className="flex-1 rounded-[18px] font-bold h-full data-[state=active]:bg-white data-[state=active]:shadow-lg gap-3 transition-all">
                   <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activeTab === 'cover' ? 'bg-primary text-white' : 'bg-accent text-muted-foreground'}`}>1</div>
                   Cover
                </TabsTrigger>
                <TabsTrigger value="pages" className="flex-1 rounded-[18px] font-bold h-full data-[state=active]:bg-white data-[state=active]:shadow-lg gap-3 transition-all">
                   <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activeTab === 'pages' ? 'bg-primary text-white' : 'bg-accent text-muted-foreground'}`}>2</div>
                   Pages
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex-1 rounded-[18px] font-bold h-full data-[state=active]:bg-white data-[state=active]:shadow-lg gap-3 transition-all">
                   <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activeTab === 'settings' ? 'bg-primary text-white' : 'bg-accent text-muted-foreground'}`}>3</div>
                   Layout
                </TabsTrigger>
             </TabsList>

             <TabsContent value="cover" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Cover Setup Area */}
                <Card className="rounded-[44px] border-none shadow-xl ring-1 ring-border bg-white overflow-hidden">
                   <CardHeader className="p-10 border-b border-accent/20 bg-gradient-to-r from-primary/5 to-transparent">
                      <div className="flex items-center gap-3">
                         <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg">
                            <BookOpen className="w-6 h-6" />
                         </div>
                         <div>
                            <CardTitle className="text-3xl font-heading font-bold italic tracking-tight underline-offset-4 decoration-primary/20 decoration-2">Catalog Brand Identity</CardTitle>
                            <CardDescription className="text-lg mt-1">Set the visual narrative for your digital collection</CardDescription>
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent className="p-10">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                         <div className="space-y-8">
                            <div className="space-y-6">
                               <div className="space-y-2">
                                  <label className="text-xs font-black uppercase tracking-[0.2em] opacity-40">Main Collection Title</label>
                                  <Input 
                                    id="cover-title-input"
                                    value={coverTitle}
                                    onChange={e => setCoverTitle(e.target.value)}
                                    placeholder="e.g. Autumn Artisan Selection"
                                    className="h-14 rounded-2xl text-xl font-bold px-6 bg-accent/10 border-none focus-visible:ring-primary/20"
                                  />
                               </div>
                               <div className="space-y-2">
                                  <label className="text-xs font-black uppercase tracking-[0.2em] opacity-40">Brand Narrative (Subtitle)</label>
                                  <Textarea 
                                    value={coverSubtitle}
                                    onChange={e => setCoverSubtitle(e.target.value)}
                                    placeholder="Briefly describe the theme of this catalog..."
                                    className="rounded-2xl min-h-[140px] px-6 py-4 bg-accent/10 border-none focus-visible:ring-primary/20 text-lg leading-relaxed"
                                  />
                               </div>
                            </div>

                            <div className="pt-8 border-t border-accent/20">
                               <div className="flex items-center justify-between mb-6">
                                  <div className="flex items-center gap-3">
                                     <SparklesIcon className="w-5 h-5 text-[#F27D26]" />
                                     <span className="text-xs font-black uppercase tracking-[0.2em] opacity-60">Design Image Architect</span>
                                  </div>
                                  {isDemo && (
                                    <span className="text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-700 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
                                      🔒 DEMO MODE LIMITATION
                                    </span>
                                  )}
                               </div>
                               <div className="flex gap-3">
                                  <Input 
                                    value={prompt}
                                    onChange={e => setPrompt(e.target.value)}
                                    placeholder="Aesthetic keywords (minimalist, rustic...)"
                                    className="h-14 rounded-2xl flex-1 bg-accent/30 border-none px-6"
                                  />
                                  <Button 
                                    onClick={generateCoverImage}
                                    disabled={isGeneratingImage || !prompt}
                                    className="h-14 rounded-2xl px-6 bg-primary text-white hover:bg-primary/90 transition-all font-bold gap-2 shadow-xl shadow-primary/20"
                                  >
                                    {isGeneratingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                    Generate
                                  </Button>
                               </div>
                               {isDemo && (
                                 <p className="mt-3.5 text-[11px] text-amber-700/80 font-bold leading-relaxed bg-amber-500/5 p-3 border border-amber-500/10 rounded-xl">
                                   ⚠️ {language === 'id' 
                                     ? "Hasil generasi cover ini hanya disimpan di cache browser Anda dalam Mode Demo. Silakan login / masuk dengan akun Google untuk sinkronisasi database cloud permanen!" 
                                     : "Cover designs are saved to local cache only in Demo Mode. Sign in with Google to permanently enable cloud database sync!"}
                                 </p>
                               )}
                            </div>
                            
                            <Button 
                               onClick={() => setActiveTab('pages')}
                               className="w-full h-16 rounded-3xl bg-secondary text-white hover:bg-secondary/90 text-lg font-bold gap-3 shadow-2xl shadow-secondary/20 transform hover:-translate-y-1 transition-all"
                            >
                               Next: Curate Pages <ArrowRight className="w-6 h-6" />
                            </Button>
                         </div>


                         <div className="space-y-4">
                            <div className="flex items-center justify-between">
                               <label className="text-sm font-bold opacity-60">Cover Image Preview</label>
                               {coverImageUrl && (
                                 <Button 
                                   variant="ghost" 
                                   size="sm" 
                                   className="h-8 text-xs font-bold text-destructive hover:bg-destructive/10"
                                   onClick={() => setCoverImageUrl('')}
                                 >
                                   Remove
                                 </Button>
                               )}
                            </div>
                            
                            <div className="relative group/cover">
                               {/* Realistic Mockup Aspect Container */}
                               <div className="aspect-[3/4] rounded-[32px] bg-accent border border-border/40 overflow-hidden relative shadow-2xl transition-all duration-700 hover:scale-[1.02] cursor-pointer flex flex-col items-center justify-center">
                                  {coverImageUrl ? (
                                    <>
                                      <img 
                                        src={coverImageUrl} 
                                        className="w-full h-full object-cover animate-in fade-in zoom-in-95 duration-1000" 
                                        alt="Cover preview" 
                                        referrerPolicy="no-referrer" 
                                      />
                                      {/* Glassy Overlay for Text Preview */}
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end text-left pointer-events-none">
                                         <p className="text-[9px] uppercase tracking-[0.3em] text-white/70 font-bold mb-2">Catalog Collection</p>
                                         <h3 className="text-2xl font-bold text-white mb-2 line-clamp-2 drop-shadow-lg">
                                           {coverTitle || "Untitled Catalog"}
                                         </h3>
                                         <p className="text-xs text-white/80 line-clamp-2 italic drop-shadow-md">
                                           {coverSubtitle || "No description provided"}
                                         </p>
                                      </div>

                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/cover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                         <label className="cursor-pointer bg-white text-black px-6 py-3 rounded-full font-bold text-sm shadow-2xl flex items-center gap-3 scale-90 group-hover/cover:scale-100 transition-transform">
                                            <ImagePlus className="w-5 h-5" /> Change Image
                                            <input 
                                              type="file" 
                                              className="hidden" 
                                              accept="image/*"
                                              onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                  const reader = new FileReader();
                                                  reader.onloadend = async () => {
                                                     const compressed = await compressImage(reader.result as string);
                                                     setCoverImageUrl(compressed);
                                                  };
                                                  reader.readAsDataURL(file);
                                                }
                                              }}
                                            />
                                         </label>
                                      </div>
                                    </>
                                  ) : (
                                    <label className="flex flex-col items-center gap-4 cursor-pointer w-full h-full justify-center hover:bg-accent/80 transition-colors">
                                       <div className="w-20 h-20 rounded-[24px] bg-white flex items-center justify-center shadow-xl mb-2">
                                          <ImagePlus className="w-10 h-10 text-primary" />
                                       </div>
                                       <div className="text-center">
                                          <p className="font-bold text-lg">Upload Cover Image</p>
                                          <p className="text-sm text-muted-foreground">3:4 Portrait Ratio</p>
                                       </div>
                                       <input 
                                         type="file" 
                                         className="hidden" 
                                         accept="image/*"
                                         onChange={async (e) => {
                                           const file = e.target.files?.[0];
                                           if (file) {
                                             const reader = new FileReader();
                                             reader.onloadend = async () => {
                                                const compressed = await compressImage(reader.result as string);
                                                setCoverImageUrl(compressed);
                                             };
                                             reader.readAsDataURL(file);
                                           }
                                         }}
                                       />
                                    </label>
                                  )}
                               </div>
                               
                               {/* Cinematic Shadows & Reflections */}
                               {coverImageUrl && (
                                 <>
                                   <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[85%] h-8 bg-black/30 blur-2xl rounded-full -z-10" />
                                   <div className="absolute top-0 left-0 w-full h-full pointer-events-none rounded-[32px] ring-1 ring-inset ring-white/20 shadow-inner" />
                                 </>
                               )}
                            </div>

                            {/* Aesthetic Instant Cover Library & Products Images */}
                            <div className="mt-8 pt-6 border-t border-accent/20 space-y-4">
                               <h4 className="text-xs font-black uppercase tracking-[0.2em] opacity-60">
                                  {language === 'id' ? 'Galeri Cover Siap Pakai' : 'Instant Cover Library'}
                                </h4>
                               
                               <Tabs defaultValue="presets" className="w-full">
                                  <TabsList className="bg-accent/30 h-10 p-1 rounded-xl w-full flex">
                                     <TabsTrigger value="presets" className="flex-1 rounded-lg text-xs font-bold py-1.5 px-3">
                                        {language === 'id' ? 'Preset Estetik' : 'Aesthetic Presets'}
                                     </TabsTrigger>
                                     {products.filter(p => p.imageUrl).length > 0 && (
                                        <TabsTrigger value="products" className="flex-1 rounded-lg text-xs font-bold py-1.5 px-3">
                                           {language === 'id' ? 'Gambar Produk' : 'Product Images'}
                                        </TabsTrigger>
                                     )}
                                  </TabsList>
                                  
                                  <TabsContent value="presets" className="mt-3">
                                     <div className="grid grid-cols-4 gap-2">
                                        {[
                                           { name: 'Coffee', nameId: 'Kopi', url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Gourmet', nameId: 'Kuliner', url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Bakery', nameId: 'Roti', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Fashion', nameId: 'Butik', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Serum', nameId: 'Skincare', url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Florist', nameId: 'Bunga', url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Tea Time', nameId: 'Teh', url: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80' },
                                           { name: 'Texture', nameId: 'Tekstur', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80' }
                                        ].map((preset, index) => (
                                           <button
                                              key={index}
                                              onClick={() => {
                                                 setCoverImageUrl(preset.url);
                                                 toast.success(language === 'id' ? `Cover diubah ke ${preset.nameId}!` : `Cover updated to ${preset.name}!`);
                                              }}
                                              className={`group relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 ${coverImageUrl === preset.url ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-black/20'}`}
                                           >
                                              <img 
                                                 src={preset.url} 
                                                 alt={preset.name}
                                                 className="w-full h-full object-cover"
                                                 referrerPolicy="no-referrer"
                                              />
                                              <div className="absolute inset-0 bg-black/40 flex items-end p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <span className="text-[10px] font-bold text-white leading-none">
                                                    {language === 'id' ? preset.nameId : preset.name}
                                                 </span>
                                              </div>
                                           </button>
                                        ))}
                                     </div>
                                  </TabsContent>
                                  
                                  <TabsContent value="products" className="mt-3">
                                     <div className="flex gap-2 pb-2 overflow-x-auto scrollbar-thin snap-x max-h-40">
                                        {products.filter(p => p.imageUrl).map((prod) => (
                                           <button
                                              key={prod.id}
                                              onClick={() => {
                                                 setCoverImageUrl(prod.imageUrl);
                                                 setCoverTitle(prod.name);
                                                 if (prod.description) setCoverSubtitle(prod.description.slice(0, 150));
                                                 toast.success(language === 'id' ? `Cover diubah sesuai produk: ${prod.name}!` : `Cover updated from product: ${prod.name}!`);
                                              }}
                                              className={`relative w-20 flex-shrink-0 aspect-[3/4] rounded-xl overflow-hidden border-2 snap-start transition-all hover:scale-105 active:scale-95 ${coverImageUrl === prod.imageUrl ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-black/20'}`}
                                              title={prod.name}
                                           >
                                              <img 
                                                 src={prod.imageUrl} 
                                                 alt={prod.name}
                                                 className="w-full h-full object-cover"
                                                 referrerPolicy="no-referrer"
                                              />
                                              <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1 text-[8px] text-white truncate font-semibold leading-none">
                                                 {prod.name}
                                              </div>
                                           </button>
                                        ))}
                                     </div>
                                  </TabsContent>
                               </Tabs>
                            </div>
                         </div>
                      </div>
                   </CardContent>
                </Card>
             </TabsContent>

             <TabsContent value="pages" className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between px-4">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-sm">
                        <Package className="w-6 h-6" />
                     </div>
                     <div>
                        <h2 className="text-2xl font-bold">Catalog Sections</h2>
                        <p className="text-sm text-muted-foreground">Manage the content and flow of your catalog</p>
                     </div>
                  </div>
               </div>
               
               <Reorder.Group axis="y" values={sections} onReorder={setSections} className="space-y-6">
               {sections.map((section, idx) => (
                 <SectionItem 
                   key={section.id} 
                   section={section} 
                   idx={idx} 
                   products={products}
                   updateSectionTitle={updateSectionTitle}
                   removeSection={removeSection}
                   toggleProductInSection={toggleProductInSection}
                   handleProductReorder={handleProductReorder}
                   sensors={sensors}
                 />
               ))}
            </Reorder.Group>

            <Button 
               onClick={addSection} 
               variant="outline" 
               className="w-full h-20 rounded-3xl border-2 border-dashed border-border/40 hover:bg-primary/5 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all gap-3 text-lg font-bold"
            >
               <Plus className="w-6 h-6" />
               Add New Section
            </Button>
             </TabsContent>
             <TabsContent value="settings" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="rounded-[44px] border-none shadow-xl ring-1 ring-border bg-white overflow-hidden">
                   <CardHeader className="p-10 border-b border-accent/20">
                      <div className="flex items-center gap-3">
                         <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg">
                            <Settings className="w-6 h-6" />
                         </div>
                         <div>
                            <CardTitle className="text-3xl font-heading font-bold italic tracking-tight">Format & Density</CardTitle>
                            <CardDescription className="text-lg mt-1">Configure physical dimensions and content density</CardDescription>
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent className="p-10 space-y-12">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                         <div className="space-y-6">
                            <label className="text-sm font-black uppercase tracking-[0.2em] opacity-40 block">Catalog Aspect Ratio</label>
                            <div className="grid grid-cols-3 gap-4">
                               {['A4', 'A5', 'Square'].map(size => (
                                 <button 
                                   key={size}
                                   onClick={() => setPageSize(size as any)}
                                   className={`p-6 rounded-[24px] border-2 transition-all flex flex-col items-center gap-4 ${
                                     pageSize === size 
                                     ? 'border-primary bg-primary/5 text-primary' 
                                     : 'border-accent bg-transparent text-muted-foreground hover:bg-accent/30'
                                   }`}
                                 >
                                    <div className={`border-2 rounded-sm ${
                                      size === 'A4' ? 'w-8 h-12' : 
                                      size === 'A5' ? 'w-6 h-9' : 'w-10 h-10'
                                    } ${pageSize === size ? 'border-primary' : 'border-current opacity-40'}`} />
                                    <span className="font-bold text-sm tracking-tight">{size}</span>
                                 </button>
                               ))}
                            </div>
                            <p className="text-sm text-muted-foreground italic">Standard A4 is recommended for most digital menus.</p>
                         </div>

                         <div className="space-y-6">
                            <label className="text-sm font-black uppercase tracking-[0.2em] opacity-40 block">Products Per Page (Density)</label>
                            <div className="grid grid-cols-4 gap-3">
                               {[2, 4, 6, 8].map(count => (
                                 <button 
                                   key={count}
                                   onClick={() => setProductsPerPage(count)}
                                   className={`h-20 rounded-[20px] border-2 transition-all flex flex-col items-center justify-center ${
                                     productsPerPage === count 
                                     ? 'border-primary bg-primary/5 text-primary' 
                                     : 'border-accent bg-transparent text-muted-foreground hover:bg-accent/30'
                                   }`}
                                 >
                                    <span className="text-2xl font-black">{count}</span>
                                    <span className="text-[9px] uppercase tracking-widest font-bold">Items</span>
                                 </button>
                               ))}
                            </div>
                            <p className="text-sm text-muted-foreground italic">Higher density shows more items but with smaller images.</p>
                         </div>
                      </div>
                      
                      <Button 
                         onClick={() => handleSaveCatalog(true)}
                         className="w-full h-16 rounded-3xl bg-primary text-white hover:bg-primary/90 text-lg font-bold gap-3 shadow-2xl cinematic-shadow"
                      >
                         Apply & Generate Preview <ArrowRight className="w-6 h-6" />
                      </Button>
                   </CardContent>
                </Card>
             </TabsContent>
          </Tabs>

          {/* Product Pool Panel */}
          <div className="xl:col-span-4 space-y-6 sticky top-24 max-h-[calc(100vh-8rem)] overflow-hidden flex flex-col">
             <Card className="rounded-3xl border-border/40 cinematic-shadow flex-1 overflow-hidden flex flex-col">
                <CardHeader className="p-6 pb-4">
                   <div className="flex items-center justify-between mb-4">
                      <CardTitle className="text-xl font-heading">Product Pool</CardTitle>
                      <div className="text-xs font-bold text-primary px-2 py-1 bg-primary/10 rounded-full">
                         {products.length} Total
                      </div>
                   </div>
                   <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input 
                        placeholder="Filter products..." 
                        className="pl-10 h-10 rounded-xl"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                   </div>
                </CardHeader>
                <CardContent className="p-0 overflow-y-auto flex-1">
                   {sections.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground space-y-2 italic">
                         <p>Create a section first to start adding products.</p>
                      </div>
                   ) : (
                     <div className="divide-y divide-border/20">
                        {filteredProducts.map(product => {
                          // Check if product is in ANY section
                          const isInAny = sections.some(s => s.productIds.includes(product.id));
                          
                          return (
                            <div key={product.id} className="p-4 hover:bg-accent/30 transition-all">
                               <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-accent border border-border/20">
                                       <img src={product.imageUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                       <p className="font-bold text-sm truncate">{product.name}</p>
                                       <p className="text-xs text-muted-foreground truncate">{product.tags[0] || 'Uncategorized'}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex flex-col gap-1 items-end">
                                     <Select 
                                       onValueChange={(sid: string) => toggleProductInSection(sid, product.id)}
                                     >
                                        <SelectTrigger className="h-8 w-24 rounded-lg bg-white shadow-sm text-[10px] font-bold">
                                          <SelectValue placeholder="Add to..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                           <SelectItem value="_cover">
                                              <div className="flex items-center gap-2 text-primary font-bold">
                                                 <BookOpen className="w-3 h-3" />
                                                 <span>Use as Cover</span>
                                              </div>
                                           </SelectItem>
                                           <div className="h-px bg-border my-1" />
                                           {sections.map(s => (
                                             <SelectItem key={s.id} value={s.id}>
                                               <div className="flex items-center gap-2">
                                                  {s.productIds.includes(product.id) && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                                                  <span>{s.title}</span>
                                               </div>
                                             </SelectItem>
                                           ))}
                                        </SelectContent>
                                     </Select>
                                     {isInAny && (
                                       <span className="text-[10px] text-green-600 font-bold flex items-center gap-1">
                                          <CheckCircle2 className="w-3 h-3" /> Included
                                       </span>
                                     )}
                                  </div>
                               </div>
                            </div>
                          );
                        })}
                     </div>
                   )}
                </CardContent>
             </Card>

             <Card className="rounded-3xl bg-secondary/30 border-none p-6 cinematic-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary cinematic-shadow">
                     <SparklesIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-secondary-foreground mb-1">Smart Recommendation</p>
                    <p className="text-xs text-secondary-foreground/70">
                       Berdasarkan kategori {shop?.category}, disarankan untuk membagi katalog dalam 3-4 seksi utama agar pelanggan mudah memilih.
                    </p>
                  </div>
                </div>
             </Card>
          </div>
        </div>
      </div>
      
      {/* Floating Action Bar (Mobile) */}
      <div className="lg:hidden fixed bottom-6 left-6 right-6 z-50 flex gap-3">
         <Button 
            disabled={isSaving || isGenerating || sections.length === 0}
            onClick={() => handleSaveCatalog(false)}
            variant="outline"
            className="flex-1 h-16 rounded-full bg-white text-foreground shadow-2xl border-white font-bold text-lg gap-2"
          >
            {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
            Save
          </Button>
         <Button 
            disabled={isGenerating || isSaving || sections.length === 0}
            onClick={() => handleSaveCatalog(true)}
            className="flex-[2] h-16 rounded-full bg-primary text-white shadow-2xl cinematic-shadow font-bold text-lg gap-2"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 />}
            {catalogId ? 'Update' : 'Generate'}
          </Button>
      </div>
    </DashboardLayout>
  );
}
