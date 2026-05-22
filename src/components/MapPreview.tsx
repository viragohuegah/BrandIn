import React from 'react';

const ACCESS_TOKEN = process.env.MAPBOX_ACCESS_TOKEN || '';

interface MapPreviewProps {
  lat?: number;
  lng?: number;
  width?: number;
  height?: number;
}

export function MapPreview({ lat, lng, width = 600, height = 400 }: MapPreviewProps) {
  const isFallbackCoords = !lat || !lng;
  const activeLat = lat || -6.223847;
  const activeLng = lng || 106.809315;

  if (!ACCESS_TOKEN) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-[#FAF9F5] border border-zinc-200 shadow-sm rounded-[32px] sm:rounded-[40px] flex flex-col items-center justify-center group min-h-[140px]">
        {/* Abstract vector map background lines */}
        <svg className="absolute inset-0 w-full h-full text-zinc-300/40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" opacity="0.3" />
          
          {/* Abstract stylized roads/curves */}
          <path d="M -50 150 Q 150 120 400 300 T 800 250" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" opacity="0.4" />
          <path d="M 120 -50 L 120 450" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.4" />
          <path d="M 320 -50 L 320 450" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" opacity="0.2" />
          <path d="M -50 320 L 800 320" fill="none" stroke="#F27D26" strokeWidth="3" strokeLinecap="round" opacity="0.1" />
          
          {/* Concentric helper circles around center */}
          <circle cx="50%" cy="50%" r="50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
          <circle cx="50%" cy="50%" r="100" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.2" />
        </svg>

        {/* Pulsing Orange Location Marker in center */}
        <div className="relative z-10 flex flex-col items-center scale-75 sm:scale-100">
          <div className="absolute w-12 h-12 -top-3 rounded-full bg-[#F27D26]/20 animate-ping [animation-duration:2s] opacity-70" />
          <div className="absolute w-6 h-6 -top-0 rounded-full bg-[#F27D26]/30 animate-pulse" />
          <div className="w-10 h-10 rounded-full bg-[#F27D26] flex items-center justify-center text-white shadow-lg relative border border-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          
          {/* Coordinates sticker */}
          <div className="mt-3 px-2.5 py-1 bg-black/80 backdrop-blur-md rounded-full shadow-md border border-white/10 text-[8px] sm:text-[9px] font-mono text-[#F27D26] uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-pulse" />
            <span>{activeLat.toFixed(5)}°N, {activeLng.toFixed(5)}°E</span>
          </div>
        </div>

        {/* Outer styling matching map preview card */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[7px] font-mono font-bold tracking-widest text-zinc-400 select-none z-10 uppercase">
          <span>COORDINATES LOOKUP</span>
          <span>BRANDIN SMART GPS Fallback</span>
        </div>

        {/* Decorative corners */}
        <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-primary/20 rounded-tl-lg pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-primary/20 rounded-br-lg pointer-events-none" />
      </div>
    );
  }

  if (isFallbackCoords) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-[32px] sm:rounded-[40px] p-6 text-center transition-colors hover:bg-zinc-100/50 min-h-[140px]">
         <div className="w-10 h-10 rounded-2xl bg-zinc-100 flex items-center justify-center mb-3 opacity-40">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
         </div>
         <p className="text-xs font-semibold opacity-60 italic">Map preview will appear here</p>
         <p className="text-[9px] uppercase font-bold tracking-widest mt-1.5 opacity-30">Enter shop address to generate locator coordinates</p>
      </div>
    );
  }

  // Mapbox static image URL
  // Orange marker matching BrandIn primary color
  const marker = `pin-l+f27d26(${lng},${lat})`;
  const style = 'light-v10';
  const zoom = 15;
  const url = `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${marker}/${lng},${lat},${zoom},0/${width}x${height}@2x?access_token=${ACCESS_TOKEN}`;

  return (
    <div className="w-full h-full rounded-[40px] overflow-hidden border border-zinc-200 shadow-sm relative group">
      <img 
        src={url} 
        alt="Store Location" 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        referrerPolicy="no-referrer"
        onError={(e) => {
          (e.target as HTMLImageElement).parentElement!.classList.add('bg-zinc-100');
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
      <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[40px] pointer-events-none" />
      
      {/* Decorative corners like in the screenshot */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-primary/20 rounded-tl-xl pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-primary/20 rounded-br-xl pointer-events-none" />
    </div>
  );
}
