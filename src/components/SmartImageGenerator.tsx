import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Upload, Loader2, Image as ImageIcon, Camera, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ai, MODELS } from '@/lib/gemini';
import { toast } from 'sonner';
import ImageCropper from './ImageCropper';
import { getFallbackProductImage } from '@/lib/unsplashFallbacks';

interface SmartImageGeneratorProps {
  category: string;
  productName: string;
  shopDescription?: string;
  stylePreset?: string;
  onImageSelect: (url: string) => void;
}

export default function SmartImageGenerator({ category, productName, shopDescription, stylePreset, onImageSelect }: SmartImageGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024; // Increased quality for initial crop
        const MAX_HEIGHT = 1024;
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

  const generateImage = async () => {
    if (!productName) {
      toast.error("Please enter a product name first");
      return;
    }
    setIsGenerating(true);
    try {
      const prompt = `A professional, high-quality, appetising photo of "${productName}" for a ${category} business. 
      Brand Identity & Background: ${shopDescription || 'No description provided'}.
      Visual Style: ${stylePreset || 'Commercial photography, studio lighting, cinematic, clean background, premium'}.
      
      Ensure the ${productName} is the central focus. High resolution 4k. 
      The image should reflect the brand essence described.`;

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

      let rawImageUrl = "";
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            rawImageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (rawImageUrl) {
        setCropSource(rawImageUrl);
        toast.info("Image generated! Please crop to finalize.");
      } else {
        throw new Error("No image generated");
      }
    } catch (err: any) {
      console.warn("AI image generation failed, falling back to curated premium stock:", err);
      try {
        const fallbackUrl = getFallbackProductImage(productName, category);
        setPreviewUrl(fallbackUrl);
        onImageSelect(fallbackUrl);
        toast.info("Selected a matches-your-brand stock photo as a seamless fallback.");
      } catch (fallbackErr) {
        toast.error(err.message || "Image generation failed. Please try again.");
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
    setPreviewUrl(finalUrl);
    onImageSelect(finalUrl);
    setCropSource(null);
    toast.success("Image updated!");
  };

  return (
    <div className="space-y-4">
      <div 
        className="aspect-square relative rounded-3xl overflow-hidden bg-accent flex items-center justify-center border-2 border-dashed border-border group"
      >
        {previewUrl ? (
          <>
            <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
               <Button size="icon" className="rounded-full h-12 w-12 bg-white text-primary" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="w-6 h-6" />
               </Button>
               <Button size="icon" className="rounded-full h-12 w-12 bg-primary text-white" onClick={generateImage}>
                  <RefreshCw className={`w-6 h-6 ${isGenerating ? 'animate-spin' : ''}`} />
               </Button>
            </div>
          </>
        ) : (
          <div className="text-center p-8 space-y-4">
            <div className="w-20 h-20 bg-white rounded-3xl mx-auto flex items-center justify-center text-muted-foreground shadow-sm">
               {isGenerating ? <Loader2 className="w-10 h-10 animate-spin text-primary" /> : <ImageIcon size={40} />}
            </div>
            {!isGenerating && (
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Button type="button" onClick={generateImage} className="rounded-full gap-2 bg-primary">
                    <Wand2 size={16} /> Generate with System
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => fileInputRef.current?.click()} className="rounded-full gap-2">
                    <Upload size={16} /> Upload Photo
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground px-4">
                  System works best if you provide a clear product name.
                </p>
              </div>
            )}
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          accept="image/*" 
          className="hidden" 
        />
      </div>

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
