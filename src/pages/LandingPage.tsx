import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Layout, Palette, ShoppingBag, CheckCircle, Zap, Languages, BookOpen, Megaphone, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { translations } from '@/lib/translations';
import { startDemoHelper } from '@/lib/demoHelper';
import { toast } from 'sonner';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, language, setLanguage } = useStore();
  const t = translations[language];

  const handleDemoClick = () => {
    startDemoHelper();
    toast.success(
      language === 'en' 
        ? 'Welcome to BrandIn Demo Session! Initialized Kopi Nusantara with 5 gourmet products.' 
        : 'Selamat datang di Demo Instan BrandIn! Memuat Toko Kopi Nusantara dengan 5 menu pilihan.'
    );
    navigate('/dashboard');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 bg-grain font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto glass-premium py-3 px-6 flex justify-between items-center rounded-[24px] md:rounded-[32px] cinematic-shadow">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 md:w-11 md:h-11 bg-primary rounded-[14px] flex items-center justify-center cinematic-shadow group-hover:rotate-12 transition-all duration-500">
              <Sparkles className="text-white w-5 h-5 md:w-6 md:h-6" />
            </div>
            <span className="font-heading text-xl md:text-2xl font-black tracking-tighter italic">BrandIn</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <div className="hidden md:flex items-center gap-8 mr-8 text-xs font-black uppercase tracking-[0.2em] text-foreground/40">
              <a href="#features" className="hover:text-primary transition-colors">Features</a>
              <a href="#showroom" className="hover:text-primary transition-colors">Styles</a>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button variant="outline" size="icon" className="rounded-full border-primary/20 hover:bg-white/40 w-10 h-10">
                  <Languages className="w-4 h-4 text-foreground/70" />
                </Button>
              } />
              <DropdownMenuContent align="end" className="bg-white/80 backdrop-blur-2xl border border-white/40 shadow-2xl rounded-2xl p-2 min-w-[160px] z-[101]">
                <DropdownMenuItem onClick={() => setLanguage('en')} className={`rounded-xl h-10 px-4 cursor-pointer transition-all ${language === 'en' ? 'bg-primary text-white font-bold shadow-lg shadow-primary/20' : 'hover:bg-accent text-foreground/80'}`}>
                  English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('id')} className={`rounded-xl h-10 px-4 cursor-pointer transition-all mt-1 ${language === 'id' ? 'bg-primary text-white font-bold shadow-lg shadow-primary/20' : 'hover:bg-accent text-foreground/80'}`}>
                  Indonesia
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" onClick={handleDemoClick} className="hidden sm:flex rounded-full px-4 h-10 text-muted-foreground hover:text-primary font-bold text-[10px] md:text-xs uppercase tracking-widest transition-all">
              {language === 'en' ? 'Try Instant Demo ☕' : 'Coba Demo Instan ☕'}
            </Button>
            <Button onClick={() => navigate(user ? '/dashboard' : '/login')} className="rounded-full px-6 md:px-8 h-10 md:h-12 bg-secondary hover:bg-secondary/90 text-white font-black text-[10px] md:text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95">
              {user ? t.dashboard : t.get_started}
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 md:pt-32 pb-20 md:pb-24 px-4 md:px-12 relative overflow-hidden bg-[#FDFDFB]">
        {/* Dynamic Background */}
        <div className="absolute inset-0 -z-10 bg-grain opacity-50">
          <div className="absolute top-1/4 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[100px] opacity-20" />
        </div>

        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Side: Text Content */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-start text-left space-y-8 md:space-y-10"
          >
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-white/40 backdrop-blur-sm shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-primary">
                  Supported by Gemini
                </span>
              </motion.div>
              
              <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[105px] font-heading font-black leading-[0.85] tracking-tight text-[#111]">
                {t.brandin_headline} <br/>
                <motion.span 
                  className="text-primary italic font-serif"
                >
                  {t.brandin_headline_suffix}
                </motion.span>
              </h1>
            </div>

            <p className="text-base md:text-xl text-[#333]/70 max-w-lg leading-relaxed font-medium">
              {t.brandin_subheadline}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center w-full sm:w-auto pt-4">
              <Button onClick={handleDemoClick} className="h-16 px-10 rounded-full text-base bg-primary hover:bg-primary/95 text-white shadow-xl hover:shadow-primary/20 transition-all font-bold flex items-center justify-center gap-3 active:scale-95 group">
                <Sparkles className="w-5 h-5 text-amber-200 animate-pulse" />
                <span>{language === 'en' ? 'Start Instant Demo' : 'Mulai Demo Instan'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </Button>
              <Button 
                onClick={() => navigate('/login')} 
                variant="outline"
                className="h-16 px-8 rounded-full text-base border-border hover:bg-accent/10 transition-all font-semibold flex items-center justify-center gap-2 active:scale-95"
              >
                <span>{language === 'en' ? 'Connect Account' : 'Masuk / Daftar Akun'}</span>
              </Button>
            </div>
          </motion.div>

          {/* Right Side: Showcase - Simple Impact */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative h-[600px] flex items-center justify-center pt-12 lg:pt-0"
          >
             <div className="relative w-full max-w-lg aspect-[3/4]">
                {/* Single, clean, high-impact Poster */}
                <motion.div 
                  initial={{ rotate: -2 }}
                  animate={{ rotate: 1 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  className="relative w-full h-full bg-white rounded-[64px] shadow-[0_60px_120px_-20px_rgba(0,0,0,0.1)] border border-border/10 overflow-hidden p-6 group/poster"
                >
                   <div className="w-full h-full rounded-[48px] overflow-hidden relative">
                      <img 
                        src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200" 
                        className="w-full h-full object-cover group-hover/poster:scale-110 transition-transform duration-[3000ms]" 
                        alt="Simple Brand Result" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      
                      {/* Brand Overlay */}
                      <div className="absolute bottom-12 left-12 right-12 text-white">
                         <div className="space-y-4">
                            <div className="flex items-center gap-4">
                               <div className="h-1 w-12 bg-primary rounded-full" />
                               <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Verified Branding</span>
                            </div>
                            <h3 className="text-4xl md:text-6xl font-heading font-black italic uppercase leading-none tracking-tighter">Your Brand <br/> Reimagined.</h3>
                         </div>
                      </div>

                      {/* Floating UI Element */}
                      <motion.div 
                        animate={{ y: [0, -20, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="absolute top-10 right-10 glass-premium p-4 rounded-3xl border border-white/40 shadow-2xl"
                      >
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                               <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#222]">Optimized</span>
                         </div>
                      </motion.div>
                   </div>
                </motion.div>

                {/* Subtle back decoration */}
                <div className="absolute inset-0 bg-primary/5 rounded-[64px] -z-10 translate-x-12 translate-y-12 blur-2xl" />
             </div>
          </motion.div>
        </div>
      </section>

      {/* Floating UI Section */}
      <section className="py-24 md:py-40 bg-[#FDFDFB] relative overflow-hidden">
         <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
               <div className="space-y-8">
                  <p className="text-xs font-black uppercase tracking-[0.5em] text-primary">Always Fresh Branding</p>
                  <h2 className="text-4xl md:text-7xl font-heading font-black leading-[0.95] tracking-tighter uppercase italic">{t.social_post} <br/> & More</h2>
                  <p className="text-lg text-muted-foreground leading-relaxed max-w-xl font-medium">
                     Create a cohesive visual system across all your touchpoints. From physical menu posters to promotional banners and social media updates.
                  </p>
               </div>

               <div className="relative h-[600px] perspective-2000">
                  {/* Floating Cards Bento */}
                  


                  <motion.div 
                    initial={{ opacity: 0, rotateY: -20 }}
                    whileInView={{ opacity: 1, rotateY: 0 }}
                    viewport={{ once: true }}
                    className="relative w-80 aspect-[9/16] bg-white rounded-[40px] shadow-2xl border border-border/10 overflow-hidden group/ig mx-auto"
                  >
                     <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover group-hover/ig:scale-110 transition-transform duration-[3000ms]" alt="ig" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                     <div className="absolute inset-0 p-10 flex flex-col justify-end text-white">
                        <div className="space-y-4">
                           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/30 backdrop-blur-md rounded-full text-[10px] font-black tracking-widest text-primary uppercase">
                              {t.ig_story}
                           </div>
                           <h4 className="text-4xl font-heading font-black leading-none uppercase italic">Premium <br/> Branding</h4>
                        </div>
                     </div>
                  </motion.div>
               </div>
            </div>
         </div>
      </section>

      {/* Marquee Social Proof */}
      <div className="py-12 border-y border-primary/5 bg-white/20 backdrop-blur-sm overflow-hidden whitespace-nowrap select-none">
        <motion.div 
          animate={{ x: [0, -1000] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="inline-flex gap-20 items-center"
        >
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 text-2xl font-black italic tracking-tighter text-foreground/10 uppercase">
              <Sparkles className="w-6 h-6 fill-current" />
              <span>Studio Quality</span>
              <span>•</span>
              <span>AI Arrangement</span>
              <span>•</span>
              <span>High-Res Export</span>
              <span>•</span>
              <span>Custom Presets</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Showroom Preview Section - Re-engineered for impact */}
      <section id="showroom" className="py-24 md:py-48 px-4 md:px-6 relative">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
             <div className="relative perspective-2000 order-2 lg:order-1">
                <motion.div 
                  initial={{ rotateY: 15, rotateX: 10, opacity: 0 }}
                  whileInView={{ rotateY: -15, rotateX: 0, opacity: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  className="relative preserve-3d"
                >
                   {/* Stack effect */}
                   <div className="absolute inset-0 translate-x-20 translate-y-20 bg-primary/5 border border-primary/10 rounded-[64px] scale-90 blur-[2px]" />
                   <div className="absolute inset-0 translate-x-10 translate-y-10 bg-white shadow-2xl rounded-[64px] border border-zinc-100" />
                   
                   <div className="relative aspect-[3/4] bg-white rounded-[64px] shadow-[0_60px_120px_-20px_rgba(242,125,38,0.15)] overflow-hidden border border-zinc-100 p-3">
                      <div className="w-full h-full rounded-[52px] overflow-hidden relative group">
                        <img 
                          src="https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&q=80&w=1200" 
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                          alt="Showcase"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-12 text-white">
                           <div className="h-1.5 w-16 bg-primary mb-6" />
                           <p className="text-xs font-black uppercase tracking-[0.5em] mb-4 opacity-60">Editorial Masterpiece</p>
                           <h3 className="text-4xl md:text-6xl font-serif italic font-black leading-[0.9] tracking-tight mb-8">Crafting <br/> Perfection</h3>
                           <div className="flex gap-4">
                              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                                 <Zap className="w-5 h-5" />
                              </div>
                              <div className="px-6 py-3 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-widest leading-none flex items-center">
                                 Auto-Optimized
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>

                   {/* Floating Logic Box */}
                   <motion.div 
                     animate={{ y: [0, -15, 0] }}
                     transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                     className="absolute -bottom-10 -right-10 md:-right-20 p-8 glass-premium rounded-[40px] shadow-2xl z-20 max-w-[280px]"
                   >
                     <div className="flex items-center gap-4 mb-4">
                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                           <Sparkles className="text-primary w-5 h-5" />
                        </div>
                        <div className="flex-1">
                           <div className="h-2 w-full bg-secondary/10 rounded-full mb-2" />
                           <div className="h-2 w-2/3 bg-secondary/10 rounded-full" />
                        </div>
                     </div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-secondary/60 italic leading-snug">
                       AI Analyzing visual weight & negative space...
                     </p>
                   </motion.div>
                </motion.div>
             </div>

             <div className="space-y-16 order-1 lg:order-2">
                <div className="space-y-6">
                   <p className="text-xs font-black uppercase tracking-[0.5em] text-primary">Intelligence Inside</p>
                   <h2 className="text-4xl md:text-7xl font-heading font-black italic tracking-tighter leading-[0.95]">
                     {t.auto_arrangement}
                   </h2>
                   <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                     {t.auto_arrangement_desc}
                   </p>
                </div>

                <div className="space-y-12">
                   {[
                     { title: t.pagination_feature, desc: "Our system intelligently organizes products into beautiful, high-conversion layouts." },
                     { title: t.consistency_feature, desc: "Automatic color harmony generated from your brand identity." },
                     { title: t.cropping_feature, desc: "Smart-zoom selects the perfect focus for every product shot." }
                   ].map((feature, i) => (
                     <motion.div 
                        key={i}
                        initial={{ x: 50, opacity: 0 }}
                        whileInView={{ x: 0, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.2 }}
                        className="flex gap-8 group"
                     >
                        <div className="text-5xl font-serif font-black italic text-primary/10 group-hover:text-primary transition-colors duration-500 select-none">
                           0{i+1}
                        </div>
                        <div className="space-y-2 pt-2">
                           <h4 className="text-2xl font-bold italic tracking-tight">{feature.title}</h4>
                           <p className="text-muted-foreground font-medium text-sm leading-relaxed max-w-sm">{feature.desc}</p>
                           <div className="h-px w-0 group-hover:w-full bg-primary/20 transition-all duration-700" />
                        </div>
                     </motion.div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Features Grid - Editorial Bento style */}
      <section id="features" className="py-24 md:py-40 bg-zinc-900 text-white overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-24">
            <div className="space-y-6">
              <p className="text-xs font-black uppercase tracking-[0.6em] text-primary">Capabilities</p>
              <h2 className="text-5xl md:text-8xl font-heading font-black italic tracking-tighter leading-none">{t.crafted_growth}</h2>
            </div>
            <p className="text-xl text-white/40 max-w-md font-medium leading-relaxed italic border-l-2 border-primary/30 pl-8">
               {t.growth_desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: t.assistant_title, icon: BookOpen, desc: t.assistant_desc, size: "lg:col-span-2" },
              { title: t.layouts_title, icon: Megaphone, desc: t.layouts_desc },
              { title: t.brand_gen_title, icon: Palette, desc: t.brand_gen_desc },
              { title: t.hq_export_title, icon: FileDown, desc: t.hq_export_desc, size: "lg:col-span-2" }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`${feature.size} p-12 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all rounded-[48px] flex flex-col justify-between group h-[400px] relative overflow-hidden`}
              >
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-12">
                    <feature.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-3xl font-bold mb-6 italic tracking-tight">{feature.title}</h3>
                  <p className="text-white/40 leading-relaxed font-medium text-sm max-w-xs">{feature.desc}</p>
                </div>
                <div className="absolute -right-10 -bottom-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700 -rotate-12">
                   <feature.icon size={280} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - The Big Finish */}
      <section className="py-24 md:py-48 px-6 bg-[#FDFDFB]">
        <div className="max-w-7xl mx-auto">
          <div className="bg-secondary rounded-[64px] p-12 md:p-32 relative overflow-hidden flex flex-col items-center text-center">
             <div className="absolute top-0 right-0 p-96 bg-primary/20 rounded-full blur-[160px] opacity-20" />
             <div className="absolute inset-0 border-[1px] border-white/5 pointer-events-none rounded-[64px]" />
             
             <motion.div 
               whileInView={{ scale: [0.98, 1], opacity: [0, 1] }}
               className="relative z-10 space-y-12 md:space-y-16 w-full"
             >
                <h2 className="text-5xl md:text-8xl font-heading font-black italic text-white leading-[0.85] tracking-[-0.04em] uppercase">
                   {t.ready_to_prof}
                </h2>
                
                <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
                  <Button onClick={handleDemoClick} className="h-24 px-16 rounded-full text-2xl bg-primary text-white hover:bg-white hover:text-secondary shadow-2xl transition-all font-black uppercase tracking-widest active:scale-95 group gap-2">
                    <Sparkles className="w-6 h-6 text-amber-200 animate-pulse" />
                    <span>{language === 'en' ? 'Try Instant Demo ☕' : 'Coba Demo Instan ☕'}</span>
                    <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-4 transition-transform duration-500" />
                  </Button>
                  
                  <div className="text-left space-y-4">
                    <p className="text-white/60 text-lg font-serif italic max-w-xs leading-tight">
                       {t.testimonial_quote}
                    </p>
                    <div className="flex items-center gap-4">
                       <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-primary" />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Trusted Excellence</span>
                    </div>
                  </div>
                </div>
             </motion.div>
          </div>
        </div>
      </section>

      {/* Footer - Sophisticated Dark */}
      <footer className="py-24 px-8 bg-secondary text-white selection:bg-primary/40">
        <div className="max-w-7xl mx-auto">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 mb-32">
              <div className="space-y-12">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary rounded-[14px] flex items-center justify-center">
                       <Sparkles className="text-white w-6 h-6" />
                    </div>
                    <span className="font-heading text-3xl font-black tracking-tighter italic">BrandIn</span>
                 </div>
                 <p className="text-lg text-white/40 font-medium leading-relaxed max-w-sm italic">
                    Helping local food & beverage businesses refresh their visual identity instantly.
                 </p>
              </div>
              

           </div>
           
           <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-12">
              <div className="flex flex-col md:flex-row items-center gap-8">
                 <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20">
                    © 2026 BrandIn Labs • DESIGN SYSTEM 1.0
                 </p>
              </div>
              <div className="flex items-center gap-8">
                 <div className="flex items-center gap-4 px-4 py-2 bg-white/5 rounded-full border border-white/10">
                    <Sparkles className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Supported by Gemini</span>
                 </div>
              </div>
           </div>
        </div>
      </footer>
    </div>
  );
}
