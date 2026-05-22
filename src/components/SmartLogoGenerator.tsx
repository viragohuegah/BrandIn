import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Upload, Loader2, RefreshCw, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ai, MODELS } from '@/lib/gemini';
import { toast } from 'sonner';
import ImageCropper from './ImageCropper';
import { generateFallbackLogoCanvas } from '@/lib/unsplashFallbacks';

interface SmartLogoGeneratorProps {
  category: string;
  shopName: string;
  description?: string;
  onLogoSelect: (url: string) => void;
  className?: string;
  onDark?: boolean;
}

export default function SmartLogoGenerator({ 
  category, 
  shopName, 
  description, 
  onLogoSelect, 
  className,
  onDark = false
}: SmartLogoGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLogos, setGeneratedLogos] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 512; // Increased slightly for logo cropping quality
        const MAX_HEIGHT = 512;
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
        
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
    });
  };

  const generateLogo = async () => {
    setIsGenerating(true);
    try {
      const prompt = `A professional, modern, and minimal logo for a ${category} business named "${shopName}". 
      Brand Identity: ${description || 'No description provided'}.
      Style: Minimalist, flat design, premium, high resolution, white background. 
      The logo should reflect the nature of ${category} and the brand identity described. Vector style.`;

      const response = await ai.models.generateContent({
        model: MODELS.image,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      let rawLogoUrl = "";
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            rawLogoUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (rawLogoUrl) {
        setCropSource(rawLogoUrl);
        toast.info("Logo generated! Please crop if needed.");
      } else {
        throw new Error("No image generated");
      }
    } catch (err: any) {
      console.warn("AI logo generation failed, falling back to dynamic vector canvas design:", err);
      try {
        const fallbackUrl = generateFallbackLogoCanvas(shopName, category);
        if (fallbackUrl) {
          setGeneratedLogos(prev => [fallbackUrl, ...prev].slice(0, 4));
          setSelectedIdx(0);
          onLogoSelect(fallbackUrl);
          toast.info("Created a stylized vector logo matching your business name as a fallback.");
        } else {
          toast.error(err.message || "Logo generation failed. Please try again.");
        }
      } catch (fallbackErr) {
        toast.error(err.message || "Logo generation failed. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        setCropSource(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = async (croppedUrl: string) => {
    const finalUrl = await compressImage(croppedUrl);
    setGeneratedLogos(prev => [finalUrl, ...prev].slice(0, 4));
    setSelectedIdx(0);
    onLogoSelect(finalUrl);
    setCropSource(null);
    toast.success("Logo updated!");
  };

  const btnBaseClass = "h-24 rounded-[28px] border flex flex-col gap-2 transition-all group overflow-hidden relative shadow-lg";
  const darkBtnClass = "border-white/20 bg-white/10 backdrop-blur-md hover:bg-white/20 hover:border-white/40";
  const lightBtnClass = "border-accent/20 bg-white hover:bg-accent/5 hover:border-primary/30";

  return (
    <div className={`space-y-6 ${className || ''}`}>
      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant="ghost" 
          type="button"
          onClick={generateLogo} 
          disabled={isGenerating || !shopName}
          className={`${btnBaseClass} ${onDark ? darkBtnClass : lightBtnClass}`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br transition-opacity opacity-0 group-hover:opacity-100 ${
            onDark ? 'from-white/10 to-transparent' : 'from-primary/5 to-transparent'
          }`} />
          {isGenerating ? (
            <Loader2 className={`w-7 h-7 animate-spin ${onDark ? 'text-white' : 'text-primary'}`} />
          ) : (
            <Wand2 className={`w-7 h-7 transition-transform group-hover:scale-110 group-hover:rotate-6 ${
              onDark ? 'text-white' : 'text-primary'
            }`} />
          )}
          <span className={`font-bold text-[11px] uppercase tracking-widest ${
            onDark ? 'text-white/90' : 'text-foreground/70'
          }`}>AI Generator</span>
        </Button>
        <Button 
          variant="ghost" 
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`${btnBaseClass} ${onDark ? darkBtnClass : lightBtnClass}`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br transition-opacity opacity-0 group-hover:opacity-100 ${
            onDark ? 'from-white/10 to-transparent' : 'from-primary/5 to-transparent'
          }`} />
          <Upload className={`w-7 h-7 transition-transform group-hover:-translate-y-1 ${
            onDark ? 'text-white' : 'text-primary'
          }`} />
          <span className={`font-bold text-[11px] uppercase tracking-widest ${
            onDark ? 'text-white/90' : 'text-foreground/70'
          }`}>Upload Logo</span>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </Button>
      </div>

      {generatedLogos.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Select a logo:</p>
          <div className="grid grid-cols-4 gap-4">
            {generatedLogos.map((url, i) => (
              <motion.button
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                onClick={() => {
                  setSelectedIdx(i);
                  onLogoSelect(url);
                }}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  selectedIdx === i ? 'border-primary ring-4 ring-primary/20' : 'border-transparent'
                }`}
              >
                <img src={url} className="w-full h-full object-cover" alt={`Logo ${i}`} referrerPolicy="no-referrer" />
                {selectedIdx === i && (
                  <div className="absolute top-1 right-1 bg-primary text-white rounded-full p-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {cropSource && (
        <ImageCropper 
          image={cropSource}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropSource(null)}
        />
      )}
    </div>
  );
}
