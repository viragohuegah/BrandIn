import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signInWithGoogle } from '@/lib/firebase';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';
import { translations } from '@/lib/translations';
import { Shop, ShopCategory, Product } from '@/types';
import { startDemoHelper } from '@/lib/demoHelper';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Languages } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { language, setLanguage, setUser, setShop, setShops, setProducts } = useStore();
  const t = translations[language];

  const handleLogin = async () => {
    try {
      const result = await signInWithGoogle();
      if (result && result.user) {
        setUser(result.user);
        toast.success('Successfully logged in!');
        navigate('/dashboard');
      } else if (!result) {
        toast.error('Authentication is not configured. Please contact the developer.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-closed-by-user') {
        return;
      }
      toast.error('Failed to log in. Please try again.');
    }
  };

  const handleDemoLogin = () => {
    startDemoHelper();
    toast.success(language === 'en' ? 'Welcome to Demo Mode!' : 'Selamat datang di Mode Demo!');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FDFDFB] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background grain texture */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] contrast-150 grayscale" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
      
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-orange-300/10 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-md w-full bg-white/60 backdrop-blur-xl rounded-[40px] p-12 shadow-2xl shadow-black/5 border border-white/60 relative z-10 text-center"
      >
        <div className="flex justify-center mb-12">
          <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/30 transform rotate-3 hover:rotate-0 transition-transform">
            <Sparkles className="text-white w-10 h-10" />
          </div>
        </div>

        <div className="space-y-2 mb-10">
          <h1 className="text-5xl font-heading font-bold italic tracking-tighter text-[#2A2A2A]">{t.welcome}</h1>
          <p className="text-muted-foreground text-lg italic leading-relaxed">
            {t.tagline}
          </p>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={handleLogin}
            className="w-full h-18 rounded-2xl text-lg bg-white border-border border shadow-sm hover:shadow-xl hover:translate-y-[-2px] transition-all text-foreground font-bold flex items-center justify-center gap-4 py-8"
          >
            <img src="https://www.google.com/favicon.ico" className="w-6 h-6" alt="Google" />
            <span>{t.login}</span>
          </Button>

          <div className="relative py-4">
             <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/60" />
             </div>
             <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#FDFDFB] px-4 text-muted-foreground font-black tracking-widest opacity-50">OR</span>
             </div>
          </div>

          <Button 
            variant="outline"
            onClick={handleDemoLogin}
            className="w-full h-16 rounded-2xl text-sm border-dashed bg-accent/30 hover:bg-white hover:border-primary/40 transition-all text-muted-foreground hover:text-primary font-bold flex flex-col items-center justify-center gap-0.5 group"
          >
            <div className="flex items-center gap-2">
               <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
               <span>{t.try_demo}</span>
            </div>
            <span className="text-[10px] opacity-60 font-normal">{t.demo_tagline}</span>
          </Button>

          <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 mt-8">
            {t.terms}
          </p>
        </div>

        <div className="mt-12 pt-8 border-t border-border/40 text-left">
           <div className="flex items-center gap-2 mb-2 text-primary font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>{t.why_google}</span>
           </div>
           <p className="text-sm text-muted-foreground">
             {t.google_desc}
           </p>
        </div>
      </motion.div>

      <div className="absolute top-10 right-10 flex items-center gap-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" className="rounded-full gap-2 border-border/60 bg-white/50 backdrop-blur-sm">
              <Languages className="w-4 h-4" />
              {language === 'en' ? 'English' : 'Indonesia'}
            </Button>
          } />
          <DropdownMenuContent align="end" className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-2xl p-1.5 min-w-[140px] z-[101]">
            <DropdownMenuItem onClick={() => setLanguage('en')} className={`rounded-xl h-10 px-3 cursor-pointer transition-all ${language === 'en' ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-white/10 text-foreground/80'}`}>
              <div className="flex items-center justify-between w-full">
                 <span>English</span>
                 {language === 'en' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('id')} className={`rounded-xl h-10 px-3 cursor-pointer transition-all mt-1 ${language === 'id' ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-white/10 text-foreground/80'}`}>
              <div className="flex items-center justify-between w-full">
                 <span>Indonesia</span>
                 {language === 'id' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Button 
        variant="ghost" 
        onClick={() => navigate('/')}
        className="absolute top-10 left-10 rounded-full gap-2 text-muted-foreground hover:text-foreground"
      >
        ← {t.back_to_home}
      </Button>
    </div>
  );
}
