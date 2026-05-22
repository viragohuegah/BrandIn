import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, CheckCircle2, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';

export default function GeneratePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const steps = [
    "Analyzing your product catalog...",
    "Applying professional typography...",
    "Optimizing image layouts...",
    "Generating brand consistency...",
    "Ready to preview!"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => {
        if (s >= steps.length - 1) {
          clearInterval(timer);
          setTimeout(() => navigate('/dashboard'), 1500); // Or to the specific catalog
          return s;
        }
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate, steps.length]);

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col items-center justify-center p-12">
        <div className="max-w-md w-full space-y-12 text-center">
          <div className="relative inline-block">
            <div className="w-32 h-32 bg-primary/10 rounded-4xl flex items-center justify-center text-primary cinematic-shadow">
               <motion.div
                 animate={{ rotate: 360 }}
                 transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
               >
                 <Zap size={60} />
               </motion.div>
            </div>
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-2xl cinematic-shadow flex items-center justify-center text-primary"
            >
               <Sparkles size={24} />
            </motion.div>
          </div>

          <div className="space-y-4">
             <h1 className="text-4xl font-heading font-bold">System is Designing</h1>
             <p className="text-muted-foreground">We're auto-arranging your products into a premium layout.</p>
          </div>

          <div className="space-y-6 text-left bg-white p-8 rounded-4xl cinematic-shadow border border-white/40">
             {steps.map((s, i) => (
               <div key={i} className="flex items-center gap-4">
                  {step > i ? (
                    <CheckCircle2 className="text-green-500 w-5 h-5 flex-shrink-0" />
                  ) : step === i ? (
                    <Loader2 className="text-primary w-5 h-5 animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-border/40 flex-shrink-0" />
                  )}
                  <span className={`font-medium ${step === i ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {s}
                  </span>
               </div>
             ))}
          </div>

          <div className="pt-8">
             <div className="h-2 w-full bg-accent rounded-full overflow-hidden">
                <motion.div 
                   className="h-full bg-primary"
                   initial={{ width: 0 }}
                   animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
                />
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
