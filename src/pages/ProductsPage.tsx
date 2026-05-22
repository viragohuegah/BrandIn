import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Settings2,
  Package,
  Wand2,
  Camera,
  Image as ImageIcon,
  MoreVertical,
  X,
  Loader2,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from '@/components/ui/sheet';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, addDoc, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import SmartImageGenerator from '@/components/SmartImageGenerator';
import { useNavigate } from 'react-router-dom';
import { translations } from '@/lib/translations';
import { Product } from '@/types';
import { getProductSeedsByCategory } from '@/lib/productSeeds';

export default function ProductsPage() {
  const { shop, products, language, user } = useStore();
  const navigate = useNavigate();
  const t = translations[language];
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    imageUrl: '',
    tags: [] as string[],
    variants: [] as { id: string; name: string; price: number }[]
  });
  const [loading, setLoading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedDemoProducts = async () => {
    if (!shop) return;
    setIsSeeding(true);
    try {
      const seedProducts = getProductSeedsByCategory(shop.category);
      
      // If running with local fallback / demo mode
      if ((shop as any).isLocalFallback || user?.uid === 'demo-user-123') {
        const { products: currentProducts, setProducts } = useStore.getState();
        const fallbackProducts = seedProducts.map((prod, index) => ({
          ...prod,
          id: `p-seed-${index}-${Date.now()}`,
          shopId: shop.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));
        setProducts([...currentProducts, ...fallbackProducts]);
        toast.success('Successfully added 5 catalog-ready demo products!');
        setIsSeeding(false);
        return;
      }

      if (!db) return;
      const productsPath = `shops/${shop.id}/products`;
      
      const seedPromises = seedProducts.map(prod => {
        return addDoc(collection(db!, productsPath), {
          ...prod,
          shopId: shop.id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      });
      
      await Promise.all(seedPromises);
      toast.success('Successfully added 5 catalog-ready demo products!');
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to auto-generate demo products.');
    } finally {
      setIsSeeding(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAddProduct = async () => {
    if (!shop) return;
    const { setProducts, products } = useStore.getState();
    setLoading(true);
    try {
      const productPayload: any = {
        name: formData.name,
        price: parseFloat(formData.price),
        description: formData.description,
        imageUrl: formData.imageUrl,
        tags: formData.tags,
      };

      if (formData.variants.length > 0) {
        productPayload.variants = formData.variants;
      }

      // If running with local fallback / demo mode
      if ((shop as any).isLocalFallback || user?.uid === 'demo-user-123') {
        if (editingProduct) {
          const updatedProducts = products.map(p => 
            p.id === editingProduct.id ? { ...p, ...productPayload, updatedAt: new Date().toISOString() } : p
          );
          setProducts(updatedProducts);
          toast.success('Product updated locally!');
        } else {
          const newProduct: Product = {
            id: 'p-local-' + Date.now(),
            ...productPayload,
            shopId: shop.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setProducts([...products, newProduct]);
          toast.success('Product added locally!');
        }
        setIsAddOpen(false);
        resetForm();
        setLoading(false);
        return;
      }

      if (!db) throw new Error('Database not connected');
      const productsPath = `shops/${shop.id}/products`;

      if (editingProduct) {
        const productRef = doc(db, productsPath, editingProduct.id);
        try {
          await updateDoc(productRef, {
            ...productPayload,
            updatedAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `${productsPath}/${editingProduct.id}`);
        }
        toast.success('Product updated!');
      } else {
        try {
          await addDoc(collection(db, productsPath), {
            ...productPayload,
            shopId: shop.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, productsPath);
        }
        toast.success('Product added!');
      }
      setIsAddOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!shop) return;
    if (confirm('Are you sure you want to delete this product?')) {
      // If running with local fallback / demo mode
      if ((shop as any).isLocalFallback || user?.uid === 'demo-user-123') {
        const { products: currentProducts, setProducts } = useStore.getState();
        setProducts(currentProducts.filter(p => p.id !== id));
        toast.success('Product deleted locally.');
        return;
      }

      const productsPath = `shops/${shop.id}/products`;
      try {
        if (!db) throw new Error('Database not connected');
        await deleteDoc(doc(db, productsPath, id));
        toast.success('Product deleted');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `${productsPath}/${id}`);
      }
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      description: product.description,
      imageUrl: product.imageUrl || '',
      tags: product.tags,
      variants: product.variants || []
    });
    setIsAddOpen(true);
  };

  const resetForm = () => {
    setFormData({ name: '', price: '', description: '', imageUrl: '', tags: [], variants: [] });
    setEditingProduct(null);
  };

  const addVariant = () => {
    const newVariant = { id: crypto.randomUUID(), name: '', price: 0 };
    setFormData({ ...formData, variants: [...formData.variants, newVariant] });
  };

  const updateVariant = (id: string, field: 'name' | 'price', value: string | number) => {
    const updatedVariants = formData.variants.map(v => 
      v.id === id ? { ...v, [field]: field === 'price' ? parseFloat(value.toString()) : value } : v
    );
    setFormData({ ...formData, variants: updatedVariants });
  };

  const removeVariant = (id: string) => {
    setFormData({ ...formData, variants: formData.variants.filter(v => v.id !== id) });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8 pb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-heading font-bold italic tracking-tight text-foreground">{t.products}</h1>
            <p className="text-muted-foreground text-xs md:text-sm italic">{t.organize_products_desc}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              disabled={isSeeding}
              onClick={handleSeedDemoProducts}
              variant="outline"
              className="h-11 md:h-12 px-4 rounded-xl md:rounded-2xl border-primary/20 hover:bg-primary/5 text-primary gap-2 text-xs md:text-sm"
            >
              {isSeeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Seed 5 Demo Products
            </Button>

            <Sheet open={isAddOpen} onOpenChange={(open) => {
               setIsAddOpen(open);
               if (!open) resetForm();
            }}>
              <SheetTrigger render={
                 <Button className="w-full md:w-auto h-11 md:h-12 px-5 md:px-6 rounded-xl md:rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 gap-2 hover:scale-[1.02] transition-transform text-xs md:text-sm">
                    <Plus className="w-4 h-4" />
                    {t.add_product}
                 </Button>
              } />
            <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
                   <SheetHeader className="pb-4 md:pb-6 border-b border-border/40">
                      <SheetTitle className="text-2xl md:text-4xl font-heading font-bold italic">
                        {editingProduct ? t.edit_product : t.add_product}
                      </SheetTitle>
                      <SheetDescription className="text-muted-foreground italic text-sm md:text-base">
                        {t.add_edit_details}
                      </SheetDescription>
                   </SheetHeader>

               <div className="space-y-8 pt-4">
                  <div className="space-y-2">
                    <Label>Product visual</Label>
                    <SmartImageGenerator 
                       category={shop?.category || ''}
                       productName={formData.name}
                       shopDescription={shop?.description}
                       stylePreset={shop?.stylePreset}
                       onImageSelect={(url) => setFormData({ ...formData, imageUrl: url })}
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <Label htmlFor="pname">Name *</Label>
                          <Input 
                            id="pname" 
                            className="h-12 rounded-xl" 
                            value={formData.name} 
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                          />
                       </div>
                       <div className="space-y-2">
                          <Label htmlFor="pprice">Price *</Label>
                          <Input 
                            id="pprice" 
                            type="number" 
                            className="h-12 rounded-xl" 
                            value={formData.price}
                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <Label htmlFor="pdesc">Description</Label>
                       <textarea 
                          id="pdesc" 
                          className="w-full min-h-[100px] p-4 rounded-xl border border-border focus:ring-primary/20 bg-white"
                          value={formData.description}
                          onChange={e => setFormData({ ...formData, description: e.target.value })}
                       />
                    </div>

                    <div className="space-y-2">
                       <Label>Tags (Comma separated)</Label>
                       <Input 
                          placeholder="e.g. Best Seller, Spicy, Summer Collection" 
                          className="h-12 rounded-xl" 
                          value={formData.tags.join(', ')}
                          onChange={e => setFormData({ ...formData, tags: e.target.value.split(',').map(s => s.trim()) })}
                       />
                    </div>
                    <div className="space-y-4">
                       <div className="flex items-center justify-between">
                          <Label className="font-bold">Variants (e.g. Size, Toppings)</Label>
                          <Button 
                             type="button" 
                             variant="outline" 
                             size="sm" 
                             onClick={addVariant}
                             className="h-8 rounded-full text-[10px] uppercase font-bold tracking-widest"
                          >
                             <Plus className="w-3 h-3 mr-1" /> Add Variant
                          </Button>
                       </div>
                       
                       <div className="space-y-3">
                          {formData.variants.map((v, idx) => (
                             <div key={v.id} className="flex gap-2 items-end group p-3 bg-accent/10 rounded-xl">
                                <div className="flex-1 space-y-1">
                                   <Label className="text-[10px] font-bold text-muted-foreground uppercase">{idx === 0 ? 'Name' : ''}</Label>
                                   <Input 
                                      placeholder="Size S / Extra Cheese"
                                      value={v.name}
                                      onChange={(e) => updateVariant(v.id, 'name', e.target.value)}
                                      className="h-10 rounded-lg bg-white"
                                   />
                                </div>
                                <div className="w-32 space-y-1">
                                   <Label className="text-[10px] font-bold text-muted-foreground uppercase">{idx === 0 ? 'Price Offset/Total' : ''}</Label>
                                   <Input 
                                      type="number"
                                      placeholder="0"
                                      value={v.price}
                                      onChange={(e) => updateVariant(v.id, 'price', e.target.value)}
                                      className="h-10 rounded-lg bg-white"
                                   />
                                </div>
                                <Button 
                                   variant="ghost" 
                                   size="icon" 
                                   onClick={() => removeVariant(v.id)}
                                   className="h-10 w-10 text-destructive hover:bg-destructive/10"
                                >
                                   <X className="w-4 h-4" />
                                </Button>
                             </div>
                          ))}
                          {formData.variants.length === 0 && (
                             <p className="text-[10px] text-muted-foreground italic text-center py-4 border-2 border-dashed border-border/40 rounded-xl">
                                No variants added. Base price will be used.
                             </p>
                          )}
                       </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 sticky bottom-0 bg-background/80 backdrop-blur-sm py-4 border-t">
                     <Button variant="ghost" onClick={() => setIsAddOpen(false)} className="h-14 px-8 rounded-full">Cancel</Button>
                     <Button 
                       disabled={!formData.name || !formData.price || loading}
                       onClick={handleAddProduct}
                       className="flex-1 h-14 rounded-full bg-primary text-white shadow-lg"
                     >
                       {loading ? <Loader2 className="animate-spin" /> : editingProduct ? 'Update Product' : 'Add Product'}
                     </Button>
                  </div>
               </div>
            </SheetContent>
          </Sheet>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 items-center">
           <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 md:w-5 md:h-5" />
              <Input 
                placeholder="Search products..." 
                className="pl-11 md:pl-12 h-11 md:h-14 rounded-xl md:rounded-2xl bg-white border-border/40 shadow-sm text-xs md:text-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <Button variant="outline" className="w-full sm:w-auto h-11 md:h-14 px-5 md:px-6 rounded-xl md:rounded-2xl gap-2 glass text-xs md:text-sm">
              <Filter className="w-4 h-4 md:w-5 md:h-5" />
              Filters
           </Button>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
           {filteredProducts.length > 0 ? filteredProducts.map((product) => (
             <motion.div 
               layout
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               key={product.id}
             >
                <Card className="group rounded-[24px] md:rounded-[32px] overflow-hidden border-none ring-1 ring-border shadow-sm hover:shadow-md hover:ring-primary/20 transition-all bg-white relative">
                   <div className="aspect-square bg-accent/30 relative overflow-hidden">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-primary/20">
                           <ImageIcon size={48} className="md:size-16" />
                        </div>
                      )}
                      
                      <div className="absolute top-2 right-2 md:top-4 md:right-4 flex gap-1.5 md:gap-2">
                        <Button 
                          onClick={() => handleEdit(product)}
                          variant="secondary" 
                          size="icon" 
                          className="h-8 w-8 md:h-10 md:w-10 rounded-full glass hover:bg-white transition-colors"
                        >
                           <Settings2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        </Button>
                        <Button 
                          onClick={() => handleDelete(product.id)}
                          variant="destructive" 
                          size="icon" 
                          className="h-8 w-8 md:h-10 md:w-10 rounded-full glass shrink-0 hover:bg-destructive transition-colors"
                        >
                           <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                        </Button>
                      </div>

                      {product.tags?.[0] && (
                        <div className="absolute bottom-2 left-2 md:bottom-4 md:left-4">
                           <div className="px-2 md:px-3 py-0.5 md:py-1 bg-primary text-white text-[8px] md:text-[10px] font-bold rounded-full shadow-lg uppercase tracking-wider">
                              {product.tags[0]}
                           </div>
                        </div>
                      )}
                   </div>

                   <CardContent className="p-4 md:p-6">
                      <div className="flex flex-col gap-1 md:gap-2 mb-2">
                        <h3 className="font-bold text-sm md:text-lg truncate pr-2">{product.name}</h3>
                        <span className="font-bold text-primary whitespace-nowrap text-xs md:text-sm">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}
                        </span>
                      </div>
                      <p className="text-[#7A7A60] text-[10px] md:text-xs italic line-clamp-2 md:min-h-[2.5rem]">
                        {product.description || 'No description provided.'}
                      </p>
                   </CardContent>
                </Card>
             </motion.div>
           )) : (
             <div className="col-span-full py-12 md:py-20 text-center space-y-4 md:space-y-6">
                <div className="max-w-[160px] md:max-w-xs mx-auto opacity-20">
                   <Package size={80} className="md:size-[120px] mx-auto" />
                </div>
                <div>
                   <h3 className="text-xl md:text-2xl font-bold font-heading">No products found</h3>
                   <p className="text-muted-foreground text-sm max-w-sm mx-auto">Start by adding your first product, or auto-generate 5 beautiful demo products matching your shop category instantly!</p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                   <Button onClick={() => setIsAddOpen(true)} size="lg" className="w-full sm:w-auto rounded-full px-6 md:px-8 h-12 md:h-14 shadow-lg">
                      <Plus className="mr-2 w-5 h-5" /> Add Product
                   </Button>
                   <Button 
                      onClick={handleSeedDemoProducts} 
                      disabled={isSeeding}
                      size="lg" 
                      variant="outline"
                      className="w-full sm:w-auto rounded-full px-6 md:px-8 h-12 md:h-14 border-primary/20 hover:bg-primary/5 text-primary gap-2 hover:scale-[1.02] transition-transform"
                   >
                      {isSeeding ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      Auto-Generate 5 Demo Products
                   </Button>
                </div>
             </div>
           )}
        </div>
      </div>
    </DashboardLayout>
  );
}
