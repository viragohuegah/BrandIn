import React from 'react';
import { motion } from 'framer-motion';
import { DesignLayout, DesignElement } from '@/types';

interface DesignRendererProps {
  layout: DesignLayout;
  scale?: number;
  className?: string;
  onClick?: () => void;
}

export const DesignRenderer: React.FC<DesignRendererProps> = ({ 
  layout, 
  scale = 1, 
  className = "",
  onClick 
}) => {
  const [w, h] = layout.aspectRatio.split(':').map(Number);
  const ratio = h / w;

  return (
    <div 
      className={`relative overflow-hidden cursor-default select-none ${className}`}
      style={{ 
        aspectRatio: layout.aspectRatio,
        backgroundColor: layout.backgroundColor,
        backgroundImage: layout.backgroundImage ? `url(${layout.backgroundImage})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        width: '100%'
      }}
      onClick={onClick}
    >
      {layout.elements.sort((a, b) => a.zIndex - b.zIndex).map((el) => (
        <DesignElementComponent key={el.id} element={el} />
      ))}
    </div>
  );
};

const DesignElementComponent: React.FC<{ element: DesignElement }> = ({ element }) => {
  const fontMap: Record<string, string> = {
    'sans-serif': "'Inter', sans-serif",
    'serif': "'Playfair Display', serif",
    'display': "'Outfit', sans-serif",
    'bebas': "'Bebas Neue', sans-serif",
    'bungee': "'Bungee', cursive",
    'luckiest': "'Luckiest Guy', cursive",
    'rubik-mono': "'Rubik Mono One', sans-serif"
  };

  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${element.x}%`,
    top: `${element.y}%`,
    width: element.width ? `${element.width}%` : 'auto',
    height: element.height ? `${element.height}%` : 'auto',
    transform: `rotate(${element.rotate || 0}deg)`,
    zIndex: element.zIndex,
    overflow: 'hidden',
    lineHeight: '1.1',
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    justifyContent: element.style.textAlign === 'center' ? 'center' : 
                   element.style.textAlign === 'right' ? 'flex-end' : 'flex-start',
    ...element.style,
    fontFamily: element.style.fontFamily ? (fontMap[element.style.fontFamily] || element.style.fontFamily) : undefined,
  };

  if (element.type === 'text') {
    return (
      <div style={style} className="leading-tight break-words">
        {element.content}
      </div>
    );
  }

  if (element.type === 'image') {
    return (
      <div style={style}>
        {element.src ? (
          <img src={element.src} alt="" className="w-full h-full object-cover rounded-[inherit]" />
        ) : (
          <div className="w-full h-full bg-accent/20 flex items-center justify-center">
            <span className="text-[8px] opacity-20">Placeholder</span>
          </div>
        )}
      </div>
    );
  }

  if (element.type === 'shape' || element.type === 'badge') {
    return (
      <div style={style}>
        {element.content}
      </div>
    );
  }

  return null;
};
