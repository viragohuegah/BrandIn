import { Catalog, Product, DesignStyle } from '@/types';

export function calculateCatalogPages(catalog: Catalog, products: Product[], style: DesignStyle) {
  const list: any[] = [];
  
  // Page 0: Cover
  list.push({ type: 'cover' });

  // Subsequent Pages: Sections
  catalog.sections.forEach(section => {
    const sectionProducts = section.productIds.map(pid => products.find(p => p.id === pid)).filter(Boolean) as Product[];
    
    if (sectionProducts.length > 0) {
      // Dynamic Pagination Heuristic
      const basePPP = style === 'Editorial Magazine' ? 1 : (catalog.productsPerPage || 4);
      const styleCapacities: Record<string, number> = {
        'Editorial Magazine': 100, // Forces 1 per page due to basePPP logic
        'Street Food Poster': 22,
        'Swiss Bauhaus': 20,
        'Pop Art Bold': 22,
        'Japanese Izakaya': 24,
        'Luxury Fine Dining': 16,
        'Minimalist Light Dining': 16,
        'Futuristic Cyberpunk': 22,
        'Tropical Botanical': 20,
      };

      const capacityFactor = styleCapacities[style as string] || 25;
      const maxWeight = basePPP * capacityFactor; 
      
      let currentPageProducts: Product[] = [];
      let currentWeight = 0;
      let pageIndexInSection = 0;

      const pushPage = () => {
        if (currentPageProducts.length > 0) {
          list.push({
            type: 'content',
            sectionTitle: section.title,
            products: [...currentPageProducts],
            ppp: basePPP
          });
          currentPageProducts = [];
          currentWeight = 0;
          pageIndexInSection++;
        }
      };

      sectionProducts.forEach(p => {
        // Weight calculation: base + desc length + variants
        let weight = 20; 
        
        // Styles with images take significantly more space
        if (['Editorial Magazine', 'Modern Catalog', 'Street Food Poster', 'Swiss Bauhaus', 'Futuristic Cyberpunk', 'Tropical Botanical', 'Pop Art Bold'].includes(style)) {
           weight += 15; // Image penalty
        }
        
        weight += (p.description?.length || 0) / 12; 
        weight += (p.variants?.length || 0) * 5;     
        
        // Tight style (Bistro/Text Menu) handles more
        if (style === 'Minimal Text Menu' || style === 'Classic Bistro') {
          weight *= 0.7; 
        }
        
        if (currentWeight + weight > maxWeight && currentPageProducts.length > 0) {
          pushPage();
        }
        
        currentPageProducts.push(p);
        currentWeight += weight;
      });
      
      pushPage();
    }
  });

  // Final Page: Contact/Back Cover
  list.push({ type: 'back' });

  return list;
}
