import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { useStore } from './store/useStore';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Toaster } from 'sonner';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import CreateShopPage from './pages/CreateShopPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import ManageCatalogPage from './pages/ManageCatalogPage';
import CatalogsPage from './pages/CatalogsPage';
import MarketingPage from './pages/MarketingPage';
import GeneratePage from './pages/GeneratePage';
import PreviewPage from './pages/PreviewPage';
import SettingsPage from './pages/SettingsPage';
import PublicCatalogPage from './pages/PublicCatalogPage';

export default function App() {
  const { setUser, setShop, setShops, setProducts, setCatalogs, setMarketingAssets, setLoading, user, shop } = useStore();

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        setShop(null);
        setProducts([]);
        setCatalogs([]);
        setMarketingAssets([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [setUser, setShop, setProducts, setCatalogs, setMarketingAssets, setLoading]);

  useEffect(() => {
    if (!user) return;
    
    // Skip Firestore listeners for demo mode or local fallback shops to prevent wiping local state
    if (user.uid === 'demo-user-123' || (shop && (shop as any).isLocalFallback)) {
      setLoading(false);
      return;
    }

    if (!db) return;
    
    setLoading(true);

    // Listen for shops
    const shopsPath = 'shops';
    const shopsRef = collection(db, shopsPath);
    const q = query(shopsRef, where('ownerId', '==', user.uid));
    
    const unsubscribeShop = onSnapshot(q, (snapshot) => {
      const shopsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any;
      setShops(shopsData);
      
      if (shopsData.length > 0) {
        // If no active shop is selected or selected shop is no longer in user's shops
        // we use the current shop from store if it exists and is still valid
        useStore.setState((state) => {
          const currentShop = state.shop;
          const stillExists = currentShop && shopsData.find((s: any) => s.id === currentShop.id);
          
          if (!stillExists) {
            return { shop: shopsData[0], isLoading: false };
          }
          
          // Update the current shop data in case it changed
          const updatedShop = shopsData.find((s: any) => s.id === currentShop?.id);
          return { shop: updatedShop, isLoading: false };
        });
      } else {
        setShop(null);
        setLoading(false);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, shopsPath);
      setLoading(false);
    });

    return () => unsubscribeShop();
  }, [user, setShops, setShop, setLoading]);

  useEffect(() => {
    if (!shop || !db) {
      setProducts([]);
      setCatalogs([]);
      setMarketingAssets([]);
      return;
    }

    // Skip listener attachment for local fallback or demo shops
    if (user?.uid === 'demo-user-123' || (shop as any).isLocalFallback) {
      return;
    }

    // Clear data immediately when shop changes to avoid stale flickers
    setProducts([]);
    setCatalogs([]);
    setMarketingAssets([]);

    // Listen for products
    const productsPath = `shops/${shop.id}/products`;
    const productsRef = collection(db, productsPath);
    const unsubscribeProducts = onSnapshot(productsRef, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any;
      setProducts(productsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, productsPath);
    });

    // Listen for catalogs
    const catalogsPath = `shops/${shop.id}/catalogs`;
    const catalogsRef = collection(db, catalogsPath);
    const unsubscribeCatalogs = onSnapshot(catalogsRef, (snapshot) => {
      const catalogsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any;
      setCatalogs(catalogsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, catalogsPath);
    });

    // Listen for marketing assets
    const marketingPath = `shops/${shop.id}/marketing`;
    const marketingRef = collection(db, marketingPath);
    const qMarketing = query(marketingRef, orderBy('createdAt', 'desc'));
    const unsubscribeMarketing = onSnapshot(qMarketing, (snapshot) => {
      const marketingData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any;
      setMarketingAssets(marketingData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, marketingPath);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeCatalogs();
      unsubscribeMarketing();
    };
  }, [shop, setProducts, setCatalogs, setMarketingAssets]);

  return (
    <Router>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/create-shop" element={!user ? <Navigate to="/login" /> : <CreateShopPage />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={!user ? <Navigate to="/login" /> : !shop ? <Navigate to="/create-shop" /> : <DashboardPage />} />
        <Route path="/products" element={!shop ? <Navigate to="/dashboard" /> : <ProductsPage />} />
        <Route path="/manage-catalog" element={!shop ? <Navigate to="/dashboard" /> : <ManageCatalogPage />} />
        <Route path="/manage-catalog/:catalogId" element={!shop ? <Navigate to="/dashboard" /> : <ManageCatalogPage />} />
        <Route path="/catalogs" element={!shop ? <Navigate to="/dashboard" /> : <CatalogsPage />} />
        <Route path="/marketing" element={!shop ? <Navigate to="/dashboard" /> : <MarketingPage />} />
        <Route path="/generate" element={!shop ? <Navigate to="/dashboard" /> : <GeneratePage />} />
        <Route path="/settings" element={!shop ? <Navigate to="/dashboard" /> : <SettingsPage />} />
        <Route path="/preview/:catalogId" element={!shop ? <Navigate to="/dashboard" /> : <PreviewPage />} />
        <Route path="/catalog/:shopId/:catalogId" element={<PublicCatalogPage />} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
